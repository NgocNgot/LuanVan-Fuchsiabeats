const Seat = require("../models/SeatModel");
const Zone = require("../models/ZoneModel");
const Stage = require("../models/StageModel");

const SeatController = {

    createSeatsBulk: async (req, res) => {
        try {
            // Cần stageId và zoneId để tạo ghế
            const { stageId, zoneId, seats, prefix, count } = req.body;

            const stage = await Stage.findById(stageId);
            if (!stage) {
                return res.status(404).json({ success: false, message: "Stage không tồn tại" });
            }
            const zone = await Zone.findById(zoneId);
            if (!zone) {
                return res.status(404).json({ success: false, message: "Zone không tồn tại" });
            }
            if (zone.stage.toString() !== stageId) {
                return res.status(400).json({ success: false, message: "Zone không thuộc Stage này" });
            }

            let seatsToCreate = [];

            if (seats && Array.isArray(seats)) {
                // Cách 1: Tạo theo danh sách (mỗi seat phải có seatNumber và position)
                seatsToCreate = seats.map(seat => ({
                    ...seat, // Phải chứa seatNumber, position: {x,y,z}
                    zone: zoneId,
                    stage: stageId,
                }));
            } else if (prefix && count) {
                // Cách 2: Tạo theo số lượng (cho Standing)
                // Cần 1 vị trí (position) chung
                if (!req.body.position) {
                    return res.status(400).json({ success: false, message: "Cần 'position' chung cho loại prefix/count" });
                }
                for (let i = 1; i <= count; i++) {
                    seatsToCreate.push({
                        seatNumber: `${prefix}-${String(i).padStart(3, '0')}`,
                        zone: zoneId,
                        stage: stageId,
                        position: req.body.position // Dùng 1 vị trí chung
                    });
                }
            } else {
                return res.status(400).json({ success: false, message: "Dữ liệu 'seats' (array) hoặc 'prefix' và 'count' là bắt buộc" });
            }

            if (seatsToCreate.length === 0) {
                return res.status(400).json({ success: false, message: "Không có ghế nào để tạo" });
            }

            const createdSeats = await Seat.insertMany(seatsToCreate);
            const createdSeatIds = createdSeats.map(seat => seat._id);

            // Thêm ID các ghế vừa tạo vào Stage
            stage.seats.push(...createdSeatIds);
            await stage.save();

            res.status(201).json({ success: true, message: `Đã tạo thành công ${createdSeats.length} ghế`, data: createdSeats });

        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    // createSeatsBulk: async (req, res) => {
    //     try {
    //         const { zoneId, seats, prefix, count } = req.body;

    //         const zone = await Zone.findById(zoneId);
    //         if (!zone) {
    //             return res.status(404).json({ success: false, message: "Zone không tồn tại" });
    //         }

    //         let seatsToCreate = [];

    //         if (seats && Array.isArray(seats)) {
    //             seatsToCreate = seats.map(seat => ({
    //                 ...seat,
    //                 zone: zoneId,
    //                 isBooked: false
    //             }));
    //         } else if (prefix && count) {
    //             // Cách 2: Tạo theo số lượng (cho Standing hoặc Seated)
    //             for (let i = 1; i <= count; i++) {
    //                 seatsToCreate.push({
    //                     seatNumber: `${prefix}-${String(i).padStart(3, '0')}`, // VD: STANDING-001
    //                     zone: zoneId,
    //                     isBooked: false
    //                 });
    //             }
    //         } else {
    //             return res.status(400).json({ success: false, message: "Dữ liệu 'seats' (array) hoặc 'prefix' và 'count' là bắt buộc" });
    //         }

    //         if (seatsToCreate.length === 0) {
    //             return res.status(400).json({ success: false, message: "Không có ghế nào để tạo" });
    //         }

    //         // 1. Dùng insertMany để tạo tất cả ghế
    //         const createdSeats = await Seat.insertMany(seatsToCreate);

    //         // 2. Lấy ID của các ghế vừa tạo
    //         const createdSeatIds = createdSeats.map(seat => seat._id);

    //         // 3. Thêm tất cả ID này vào mảng 'seats' của Zone
    //         zone.seats.push(...createdSeatIds);
    //         await zone.save();

    //         res.status(201).json({ success: true, message: `Đã tạo thành công ${createdSeats.length} ghế`, data: createdSeats });

    //     } catch (err) {
    //         res.status(500).json({ success: false, message: err.message });
    //     }
    // },

    // Lấy tất cả Seats của 1 Zone
    getSeatsByZone: async (req, res) => {
        try {
            const { zoneId } = req.params;
            const seats = await Seat.find({ zone: zoneId });
            res.json({ success: true, data: seats });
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
            const deletedSeat = await Seat.findByIdAndDelete(req.params.id);
            if (!deletedSeat) {
                return res.status(404).json({ success: false, message: "Seat not found" });
            }

            // Xóa Seat ref khỏi Zone
            await Zone.findByIdAndUpdate(deletedSeat.zone, {
                $pull: { seats: deletedSeat._id }
            });

            res.json({ success: true, message: "Seat deleted" });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },
};

module.exports = SeatController;