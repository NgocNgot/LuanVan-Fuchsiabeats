"use client";

import {
    useEffect, useState, useRef, forwardRef, useImperativeHandle
} from "react";
import { useReactToPrint } from "react-to-print";
import { getBookingByIdAPI } from "@/api/bookings";
import { fetchZonesByStageId } from "@/api/zones";
import { Booking } from "@/types/Booking";
import { Zone } from "@/types/Zone";

import {
    CircularProgress,
    Card,
    CardContent,
    Typography,
    Divider,
    Box,
    Grid,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip
} from "@mui/material";
import Image from "next/image";
import { CheckCircle, AccessTime, Print, Place, EventSeatRounded } from "@mui/icons-material";
import { format } from "date-fns";
import { vi } from "date-fns/locale";

const getStatusDetails = (status: string) => {
    switch (status) {
        case "Succeeded":
            return {
                label: "Thành công",
                color: "#15803D",
                icon: <CheckCircle fontSize="small" />,
            };
        case "Failed":
            return {
                label: "Thất bại",
                color: "#B91C1C",
                icon: null,
            };
        default:
            return {
                label: status,
                description: "",
                color: "#6B7280",
                icon: null,
            };
    }
};

export interface BookingDetailModalHandle {
    triggerPrint: () => void;
}

const BookingDetailModal = forwardRef<BookingDetailModalHandle, { bookingId: string }>(
    function BookingDetailModal({ bookingId }, ref) {
        const [booking, setBooking] = useState<Booking | null>(null);
        const [zones, setZones] = useState<Zone[]>([]);
        const [loading, setLoading] = useState(true);
        const [pendingPrint, setPendingPrint] = useState(false);
        const printRef = useRef<HTMLDivElement | null>(null);

        const handlePrint = useReactToPrint({
            contentRef: printRef,
            documentTitle: `Booking-${booking?._id || "Invoice"}`,
        });

        useImperativeHandle(ref, () => ({
            triggerPrint: () => {
                if (loading) {
                    setPendingPrint(true);
                } else if (handlePrint) {
                    handlePrint();
                }
            },
        }));

        useEffect(() => {
            if (pendingPrint && !loading && handlePrint) {
                handlePrint();
                setPendingPrint(false);
            }
        }, [pendingPrint, loading, handlePrint]);

        useEffect(() => {
            const fetchBookingAndZones = async () => {
                if (!bookingId) return;
                setLoading(true);
                try {
                    // 1. Lấy thông tin Booking
                    const bookingData = await getBookingByIdAPI(bookingId);
                    setBooking(bookingData);

                    // 2. Lấy thông tin Event và Stage từ Booking vừa lấy được
                    const event = bookingData.event as any;
                    // Xử lý trường hợp stage là object hoặc string ID
                    const stageId = (event?.stage && typeof event.stage === 'object') ? event.stage._id : event?.stage;

                    // 3. Nếu có stageId, gọi API lấy danh sách Zones (Logic giống MyTickets)
                    if (stageId) {
                        const zonesData = await fetchZonesByStageId(stageId);
                        setZones(zonesData);
                    }

                } catch (err) {
                    console.error("Lỗi tải dữ liệu:", err);
                } finally {
                    setLoading(false);
                }
            };
            fetchBookingAndZones();
        }, [bookingId]);

        // Hàm tìm Zone cho ghế (Logic giống MyTickets)
        const findZoneForSeat = (seatId: string) => {
            if (!seatId || zones.length === 0) return null;
            return zones.find(z => z.seats.includes(seatId));
        };

        if (loading) return <div className="flex justify-center items-center h-60"><CircularProgress /></div>;
        if (!booking) return <Typography color="error" align="center" className="mt-20">Không tìm thấy đơn đặt vé.</Typography>;

        const currentStatusDetails = getStatusDetails(booking.status);
        const event = booking.event as any;
        const customer = booking.customer as any;
        const user = customer?.user || {};

        return (
            <Box ref={printRef} className="p-4 bg-white text-black">

                <Grid container spacing={2}>

                    <Grid size={{ xs: 12, md: 8 }}>
                        <Grid size={12} className="text-gray-800 flex justify-between items-center p-3 border border-gray-200 rounded-md mb-4">
                            <Box>
                                <div className="font-semibold flex gap-2">
                                    <p>Mã đơn đặt vé: </p> <p className="text-dark-pink">{booking._id}</p>
                                </div>
                                <div className="flex gap-1 text-sm text-gray-500 text-center items-center">
                                    <AccessTime sx={{ fontSize: 16 }} /> {new Date(booking.createdAt).toLocaleString("vi-VN", {
                                        day: "2-digit",
                                        month: "2-digit",
                                        year: "numeric",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                    })}
                                </div>

                            </Box>
                            <Chip
                                label={currentStatusDetails.label.toUpperCase()}
                                sx={{
                                    fontWeight: "bold",
                                    padding: "2px 8px",
                                    fontSize: 12,
                                    color: "white",
                                    backgroundColor: currentStatusDetails.color,

                                }}
                            />

                        </Grid>

                        <Card variant="outlined" sx={{ mb: 2, borderRadius: 2, display: 'flex', overflow: 'hidden' }}>
                            {event.image && (
                                <Box position="relative" width={120} minHeight={90} sx={{ display: { xs: 'none', sm: 'block' } }}>
                                    <Image src={event.image} alt={event.name} fill className="object-cover" />
                                </Box>
                            )}
                            <CardContent sx={{ flex: 1 }}>
                                <Typography variant="body1" fontWeight="bold" color="primary.main" gutterBottom>
                                    {event.name}
                                </Typography>
                                <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                                    <AccessTime fontSize="small" color="action" />
                                    <Typography variant="body2">
                                        {format(new Date(event.time), "HH:mm - EEEE, dd/MM/yyyy", { locale: vi })}
                                    </Typography>
                                </Box>
                                <Box display="flex" alignItems="start" gap={1}>
                                    <Place fontSize="small" color="action" />
                                    <Typography variant="body2">
                                        {event.place?.name} - {event.place?.address}
                                    </Typography>
                                </Box>
                            </CardContent>
                        </Card>

                        <TableContainer component={Card} variant="outlined" sx={{ borderRadius: 2 }}>
                            <Table size="small">
                                <TableHead sx={{ bgcolor: "#f3f4f6" }}>
                                    <TableRow>
                                        <TableCell><strong>STT</strong></TableCell>
                                        <TableCell><strong>Khu vực</strong></TableCell>
                                        <TableCell><strong>Ghế</strong></TableCell>
                                        <TableCell><strong>Giá vé</strong></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {booking.tickets && booking.tickets.map((ticket: any, index: number) => {
                                        const seat = ticket.eventSeat?.seat || {};
                                        const matchedZone = findZoneForSeat(seat._id);
                                        return (
                                            <TableRow key={ticket._id}>
                                                <TableCell>{index + 1}</TableCell>
                                                <TableCell>
                                                    {matchedZone?.type && (
                                                        <Typography>
                                                            [{matchedZone.type}] {matchedZone?.name || "N/A"}
                                                        </Typography>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <Box display="flex" alignItems="center" gap={1}>
                                                        <EventSeatRounded fontSize="small" color="action" />
                                                        <strong>{seat.seatNumber}</strong>
                                                    </Box>
                                                </TableCell>
                                                <TableCell>
                                                    {ticket.price?.toLocaleString("vi-VN")} VND
                                                </TableCell>
                                            </TableRow>
                                        )
                                    })}
                                    {(!booking.tickets || booking.tickets.length === 0) && (
                                        <TableRow>
                                            <TableCell colSpan={3} align="center">Không có thông tin vé</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Grid>

                    {/* CỘT PHẢI: THANH TOÁN & KHÁCH HÀNG */}
                    <Grid size={{ xs: 12, md: 4 }}>
                        <Card variant="outlined" sx={{ borderRadius: 2 }}>
                            <CardContent>
                                <Typography variant="overline">
                                    KHÁCH HÀNG
                                </Typography>
                                <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                                    {user.name}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {user.email}
                                </Typography>


                                <Divider sx={{ my: 1 }} />

                                <Typography variant="overline">
                                    THANH TOÁN
                                </Typography>
                                <Box display="flex" justifyContent="space-between" mb={1}>
                                    <Typography variant="body2">Số lượng vé:</Typography>
                                    <Typography variant="body2" fontWeight="bold">{booking.tickets?.length || 0}</Typography>
                                </Box>
                                <Box display="flex" justifyContent="space-between" mb={1}>
                                    <Typography variant="body2">Tạm tính:</Typography>
                                    <Typography variant="body2">
                                        {booking.totalAmount?.toLocaleString("vi-VN")} VND
                                    </Typography>
                                </Box>
                                <Box display="flex" justifyContent="space-between" alignItems="center" mt={1} pt={2} borderTop="1px dashed #ccc">
                                    <Typography variant="subtitle1" fontWeight="bold">Thành tiền:</Typography>
                                    <Typography variant="subtitle1" fontWeight="bold" color="primary.main">
                                        {booking.totalAmount?.toLocaleString("vi-VN")} VND
                                    </Typography>
                                </Box>
                            </CardContent>
                        </Card>

                        <Box mt={2}>
                            <Button
                                onClick={handlePrint}
                                variant="contained"
                                fullWidth
                                size="large"
                                startIcon={<Print />}
                                sx={{
                                    boxShadow: 2,
                                    '@media print': { display: 'none' },
                                }}
                            >
                                In Đơn Đặt Vé
                            </Button>
                        </Box>
                    </Grid>
                </Grid>
            </Box>
        );
    }
);

export default BookingDetailModal;