"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Cookies from "js-cookie";
import { Booking } from "@/types/Booking";
import { Ticket } from "@/types/Ticket";
import { Event } from "@/types/Event";
import { Seat } from "@/types/Seat";
import { Zone } from "@/types/Zone";
import { EventSeat } from "@/types/EventSeat";

import { getBookingByIdAPI } from "@/api/bookings";
import { fetchZonesByStageId } from "@/api/zones";

import { Button, CircularProgress, Alert, Box, Typography, Paper, Divider } from "@mui/material";
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { format } from "date-fns";
import { vi } from "date-fns/locale";

function BookingSuccessContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [booking, setBooking] = useState<Booking | null>(null);
    const [zones, setZones] = useState<Zone[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const bookingId = searchParams.get("booking_id");

    useEffect(() => {
        if (!bookingId) {
            setError("Không tìm thấy mã đặt vé.");
            setLoading(false);
            return;
        }

        const token = Cookies.get("token");
        if (!token) {
            setError("Vui lòng đăng nhập để xem đơn đặt vé.");
            setLoading(false);
            return;
        }

        const fetchData = async () => {
            try {
                const bookingData = await getBookingByIdAPI(bookingId);
                setBooking(bookingData);
                const event = bookingData.event as Event;
                const stageId = typeof event.stage === 'object' ? (event.stage as any)._id : event.stage;

                if (stageId) {
                    const zonesData = await fetchZonesByStageId(stageId);
                    setZones(zonesData);
                }
            } catch (err) {
                console.error(err);
                setError("Lỗi tải dữ liệu.");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [bookingId]);

    if (loading) {
        return <div className="flex justify-center items-center h-96"><CircularProgress sx={{ color: "#C26C85" }} /></div>;
    }

    if (error) {
        return <Alert severity="error">{error}</Alert>;
    }

    if (!booking) {
        return <Alert severity="warning">Không tìm thấy đơn đặt vé.</Alert>;
    }

    const event = booking.event as Event;
    const findZone = (seatId: string) => zones.find(z => z.seats.includes(seatId));

    return (
        <Paper elevation={0} sx={{ p: { xs: 2, md: 4 }, border: 1, borderColor: 'grey.200', borderRadius: 3 }}>
            <Box className="text-center">
                <CheckCircleIcon sx={{ fontSize: 60, color: "success.main" }} />
                <Typography variant="h4" component="h1" className="font-semibold mt-4 mb-2">Đặt vé thành công!</Typography>
                <Typography variant="body1" color="textSecondary" className="mb-4">
                    Cảm ơn bạn đã mua vé. Vé của bạn đã được xác nhận.
                </Typography>
                <Typography variant="subtitle1" className="font-medium">
                    Mã đặt vé: <span className="text-dark-pink">{booking._id}</span>
                </Typography>
            </Box>
            <Divider sx={{ my: 4 }} />

            {/* Tóm tắt vé */}
            <Box>
                <p className="text-xl font-semibold pb-3">Thông tin vé</p>
                <div className="space-y-4 max-h-64 overflow-y-auto pr-2">
                    {(booking.tickets as Ticket[]).map(ticket => {
                        const eventSeat = ticket.eventSeat as EventSeat;
                        const seat = eventSeat.seat as Seat;
                        const zone = findZone(seat._id);
                        const imageUrl = event.image || "/placeholder.jpg";

                        return (
                            <div key={ticket._id} className="flex items-center gap-4">
                                <Image src={imageUrl} alt={event.name} width={64} height={64} className="rounded-md object-cover border" />
                                <div className="flex-grow">
                                    <p className="font-medium line-clamp-1">{event.name}</p>
                                    <p className="text-sm text-gray-500">
                                        {`Zone: ${zone.name} - Ghế: ${seat.seatNumber}`}
                                    </p>
                                </div>
                                <p className="font-semibold">{ticket.price.toLocaleString("vi-VN")} VND</p>
                            </div>
                        )
                    })}
                </div>
            </Box>

            <Divider sx={{ my: 4 }} />

            {/* Chi tiết */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Box>
                    <p className="text-xl font-semibold pb-3">Thông tin sự kiện</p>
                    <Typography variant="body1" className="font-medium">{event.name}</Typography>
                    <Typography variant="body2" color="textSecondary">Địa điểm: {event.place.name}, {event.place.address}</Typography>
                    <Typography variant="body2" color="textSecondary">
                        Thời gian: {format(new Date(event.time), "HH:mm, dd/MM/yyyy", { locale: vi })}
                    </Typography>
                </Box>

                <Box>
                    <div className="flex justify-between font-semibold">
                        <span className="text-xl font-semibold pb-3">Thanh toán</span>
                        <span className="text-dark-pink">{booking.totalAmount.toLocaleString("vi-VN")} VND</span>
                    </div>
                </Box>
            </div>

            <div className="text-end flex mt-8 justify-end gap-4">
                <Button variant="outlined" sx={{ color: '#C26C85', borderColor: '#C26C85', '&:hover': { borderColor: '#C26C85', backgroundColor: '#FFF0F5' } }} onClick={() => router.push('/events')}>
                    Khám phá sự kiện khác
                </Button>
                <Button variant="contained" sx={{ backgroundColor: "#C26C85", borderRadius: '8px', "&:hover": { backgroundColor: "#FDA4AF" } }} onClick={() => router.push('/user/me?tab=tickets')}>
                    Xem vé của tôi
                </Button>
            </div>
        </Paper>
    );
}

export default function BookingSuccessPage() {
    return (
        <div className="container mx-auto px-10 text-gray-800 my-4">
            <Suspense fallback={<div className="flex justify-center items-center h-96"><CircularProgress sx={{ color: "#C26C85" }} /></div>}>
                <BookingSuccessContent />
            </Suspense>
        </div>
    );
}