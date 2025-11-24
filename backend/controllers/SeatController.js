const Seat = require("../models/SeatModel");
const Zone = require("../models/ZoneModel");
const Stage = require("../models/StageModel");
const Event = require("../models/EventModel");
const EventSeat = require("../models/EventSeatModel");

const generateZonePrefix = (zoneName) => {
    if (!zoneName) return "Z";

    // 1. Chuyển tiếng Việt có dấu thành không dấu, đặc biệt xử lý Đ/đ
    const noTone = zoneName
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "D");

    // 2. Tách từ và lấy chữ cái đầu
    const words = noTone.split(/\s+/);
    let prefix = "";

    words.forEach(word => {
        // Nếu là số thì lấy nguyên (VD: "1" trong "Zone 1")
        if (!isNaN(word)) {
            prefix += word;
        } else {
            // Lấy chữ cái đầu, viết hoa
            prefix += word.charAt(0).toUpperCase();
        }
    });

    return prefix; // VD: "Đạp gió 1" -> "DG1"
};

// --- HELPER: Lấy số thứ tự tiếp theo cho Zone ---
const getNextSeatNumberIndex = async (zoneId, prefix) => {
    // Tìm tất cả ghế trong zone có seatNumber bắt đầu bằng prefix
    // Regex: Bắt đầu bằng Prefix + dấu gạch ngang (VD: "DG1-")
    const regex = new RegExp(`^${prefix}-`);
    const seats = await Seat.find({ zone: zoneId, seatNumber: { $regex: regex } }).select('seatNumber');

    if (seats.length === 0) return 1;

    // Lấy ra số lớn nhất hiện tại
    let maxNum = 0;
    seats.forEach(seat => {
        // seatNumber format: "DG1-005" -> split ra lấy phần số "005"
        const parts = seat.seatNumber.split('-');
        const numPart = parseInt(parts[parts.length - 1], 10);
        if (!isNaN(numPart) && numPart > maxNum) {
            maxNum = numPart;
        }
    });

    return maxNum + 1;
};

const SeatController = {
    createSeatsBulk: async (req, res) => {
        try {
            // Cần stageId và zoneId để tạo ghế
            const { stageId, seats, count } = req.body;

            const stage = await Stage.findById(stageId);
            if (!stage) {
                return res.status(404).json({ success: false, message: "Stage không tồn tại" });
            }
            let finalPrefix = req.body.prefix ? req.body.prefix.toUpperCase() : "S";

            // Logic lấy số thứ tự tiếp theo của Stage (thay vì Zone)
            const regex = new RegExp(`^${finalPrefix}-`);
            const existingSeats = await Seat.find({ stage: stageId, seatNumber: { $regex: regex } }).select('seatNumber');

            let maxNum = 0;
            existingSeats.forEach(s => {
                const parts = s.seatNumber.split('-');
                const numPart = parseInt(parts[parts.length - 1], 10);
                if (!isNaN(numPart) && numPart > maxNum) maxNum = numPart;
            });
            let startIndex = maxNum + 1;

            let seatsToCreate = [];

            if (seats && Array.isArray(seats)) {
                seatsToCreate = seats.map((seat, index) => {
                    const currentNum = startIndex + index;
                    const seatName = `${finalPrefix}-${String(currentNum).padStart(3, '0')}`;
                    return {
                        ...seat,
                        seatNumber: seat.seatNumber || seatName,
                        stage: stageId,
                    };
                });
            } else {
                return res.status(400).json({ success: false, message: "Dữ liệu 'seats' (array) hoặc 'prefix' và 'count' là bắt buộc" });
            }

            if (seatsToCreate.length === 0) {
                return res.status(400).json({ success: false, message: "Không có ghế nào để tạo" });
            }
            const createdSeats = await Seat.insertMany(seatsToCreate);

            // // Tìm tất cả các Event đang sử dụng Stage này
            // const relatedEvents = await Event.find({ stage: stageId });
            // if (relatedEvents.length > 0) {
            //     const eventSeatsPayload = [];
            //     relatedEvents.forEach(event => {
            //         createdSeats.forEach(seat => {
            //             eventSeatsPayload.push({
            //                 event: event._id,
            //                 seat: seat._id,
            //                 isBooked: false
            //             });
            //         });
            //     });

            //     if (eventSeatsPayload.length > 0) {
            //         await EventSeat.insertMany(eventSeatsPayload);
            //         console.log(`Đã tự động tạo ${eventSeatsPayload.length} EventSeat cho ${relatedEvents.length} sự kiện.`);
            //     }
            // }

            res.status(201).json({ success: true, message: `Đã tạo thành công ${createdSeats.length} ghế`, data: createdSeats });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },
    // createSeatsBulk: async (req, res) => {
    //     try {
    //         // Cần stageId và zoneId để tạo ghế
    //         const { stageId, zoneId, seats, count } = req.body;

    //         const stage = await Stage.findById(stageId);
    //         if (!stage) {
    //             return res.status(404).json({ success: false, message: "Stage không tồn tại" });
    //         }
    //         const zone = await Zone.findById(zoneId);
    //         if (!zone) {
    //             return res.status(404).json({ success: false, message: "Zone không tồn tại" });
    //         }
    //         if (zone.stage.toString() !== stageId) {
    //             return res.status(400).json({ success: false, message: "Zone không thuộc Stage này" });
    //         }
    //         let finalPrefix = req.body.prefix;
    //         if (!finalPrefix) {
    //             finalPrefix = generateZonePrefix(zone.name);
    //         } else {
    //             // Kể cả client gửi lên, cũng nên chuẩn hóa (VD: chữ Hoa)
    //             finalPrefix = finalPrefix.toUpperCase();
    //         }

    //         let seatsToCreate = [];

    //         if (seats && Array.isArray(seats)) {
    //             let startIndex = await getNextSeatNumberIndex(zoneId, finalPrefix);
    //             seatsToCreate = seats.map(seat => ({
    //                 ...seat, // Phải chứa seatNumber, position: {x,y,z}
    //                 zone: zoneId,
    //                 stage: stageId,
    //             }));
    //         } else if (prefix && count) {
    //             if (!req.body.position) {
    //                 return res.status(400).json({ success: false, message: "Cần 'position' chung cho loại prefix/count" });
    //             }
    //             for (let i = 1; i <= count; i++) {
    //                 seatsToCreate.push({
    //                     seatNumber: `${prefix}-${String(i).padStart(3, '0')}`,
    //                     zone: zoneId,
    //                     stage: stageId,
    //                     position: req.body.position
    //                 });
    //             }
    //         } else {
    //             return res.status(400).json({ success: false, message: "Dữ liệu 'seats' (array) hoặc 'prefix' và 'count' là bắt buộc" });
    //         }

    //         if (seatsToCreate.length === 0) {
    //             return res.status(400).json({ success: false, message: "Không có ghế nào để tạo" });
    //         }
    //         const createdSeats = await Seat.insertMany(seatsToCreate);

    //         // Tìm tất cả các Event đang sử dụng Stage này
    //         const relatedEvents = await Event.find({ stage: stageId });
    //         if (relatedEvents.length > 0) {
    //             const eventSeatsPayload = [];
    //             relatedEvents.forEach(event => {
    //                 createdSeats.forEach(seat => {
    //                     eventSeatsPayload.push({
    //                         event: event._id,
    //                         seat: seat._id,
    //                         isBooked: false
    //                     });
    //                 });
    //             });

    //             if (eventSeatsPayload.length > 0) {
    //                 await EventSeat.insertMany(eventSeatsPayload);
    //                 console.log(`Đã tự động tạo ${eventSeatsPayload.length} EventSeat cho ${relatedEvents.length} sự kiện.`);
    //             }
    //         }

    //         res.status(201).json({ success: true, message: `Đã tạo thành công ${createdSeats.length} ghế`, data: createdSeats });
    //     } catch (err) {
    //         res.status(500).json({ success: false, message: err.message });
    //     }
    // },

    // Lấy tất cả Seats của 1 Zone

    getSeatsByStage: async (req, res) => {
        try {
            const { stageId } = req.params;
            const seats = await Seat.find({ stage: stageId });
            res.json({ success: true, data: seats });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },
    getSeatsByZone: async (req, res) => {
        try {
            const { zoneId } = req.params;
            const seats = await Seat.find({ zone: zoneId });
            res.json({ success: true, data: seats });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    updateSeat: async (req, res) => {
        try {
            const { position, seatNumber } = req.body;
            const updateData = {};
            if (position) updateData.position = position;
            if (seatNumber) updateData.seatNumber = seatNumber;

            const updatedSeat = await Seat.findByIdAndUpdate(
                req.params.id,
                { $set: updateData },
                { new: true }
            );

            if (!updatedSeat) return res.status(404).json({ success: false, message: "Seat not found" });
            res.json({ success: true, data: updatedSeat });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    // Cập nhật trạng thái một Seat (VD: đã đặt)
    updateSeatStatus: async (req, res) => {
        try {
            const { isBooked } = req.body;
            if (typeof isBooked !== 'boolean') {
                return res.status(400).json({ success: false, message: "'isBooked' (boolean) là bắt buộc" });
            }

            const updatedSeat = await Seat.findByIdAndUpdate(
                req.params.id,
                { $set: { isBooked: isBooked } },
                { new: true }
            );

            if (!updatedSeat) return res.status(404).json({ success: false, message: "Seat not found" });
            res.json({ success: true, data: updatedSeat });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    // Xóa một Seat
    deleteSeat: async (req, res) => {
        try {
            const seatId = req.params.id;
            const deletedSeat = await Seat.findByIdAndDelete(seatId);
            if (!deletedSeat) {
                return res.status(404).json({ success: false, message: "Seat not found" });
            }

            // Tìm tất cả các Zone có chứa ghế này và pull ra
            await Zone.updateMany(
                { seats: seatId },
                { $pull: { seats: seatId } }
            );

            //await EventSeat.deleteMany({ seat: seatId });

            res.json({ success: true, message: "Seat deleted" });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },
    // deleteSeat: async (req, res) => {
    //     try {
    //         const deletedSeat = await Seat.findByIdAndDelete(req.params.id);
    //         if (!deletedSeat) {
    //             return res.status(404).json({ success: false, message: "Seat not found" });
    //         }

    //         // Xóa Seat ref khỏi Zone
    //         await Zone.findByIdAndUpdate(deletedSeat.zone, {
    //             $pull: { seats: deletedSeat._id }
    //         });
    //         await EventSeat.deleteMany({ seat: req.params.id });

    //         res.json({ success: true, message: "Seat deleted" });
    //     } catch (err) {
    //         res.status(500).json({ success: false, message: err.message });
    //     }
    // },
};

module.exports = SeatController;