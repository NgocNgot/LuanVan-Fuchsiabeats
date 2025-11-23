// @/app/user/me/MyTickets.tsx
"use client";

import { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { useAuth } from "@/context/AuthContext";
import { getCustomerIdFromToken } from "@/api/customers";
import { getTicketsByCustomerAPI } from "@/api/tickets";
import { fetchZonesByStageId } from "@/api/zones";

import { Ticket } from "@/types/Ticket";
import { Event } from "@/types/Event";
import { EventSeat } from "@/types/EventSeat";
import { Seat } from "@/types/Seat";
import { Zone } from "@/types/Zone";
import { Booking } from "@/types/Booking";

import {
    CircularProgress, Typography, Modal, Box, IconButton
} from "@mui/material";
import { MapPin } from "lucide-react";
import { AccessTime, Close } from "@mui/icons-material";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { useQRCode } from "next-qrcode";

const TICKET_TABS = [
    { label: "Tất cả", value: "ALL" },
    { label: "Sắp diễn ra", value: "UPCOMING" },
    { label: "Đã diễn ra", value: "PAST" },
    { label: "Đã hủy", value: "CANCELLED" },
];

function TicketDetailModal({ ticket, customerName, zone, onClose }: {
    ticket: Ticket,
    customerName: string,
    zone?: Zone,
    onClose: () => void
}) {
    const { Canvas } = useQRCode();
    const event = ticket.event as Event;
    const eventSeat = ticket.eventSeat as EventSeat;
    const seat = eventSeat.seat as Seat;
    const ticketId = ticket._id;

    return (
        <Modal open={true} onClose={onClose}>
            <Box className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-md bg-white rounded-lg shadow-lg p-6 outline-none text-gray-800">
                <div className="flex justify-between items-center mb-4">
                    <Typography variant="h6" component="h2" className="font-bold">Chi tiết vé</Typography>
                    <IconButton onClick={onClose} size="small">
                        <Close />
                    </IconButton>
                </div>

                <div className="text-center my-4">
                    {/* Placeholder cho QR Code, bạn có thể thay bằng thư viện QR sau */}
                    <Box className="flex flex-col items-center justify-center bg-gray-100 p-4 rounded-lg">
                        <Canvas
                            text={ticketId}
                            options={{
                                margin: 0,
                                scale: 4,
                                width: 150,
                            }}
                        />
                        <Typography variant="inherit" className="pt-3">
                            Mã vé: <span className="font-semibold text-dark-pink">{ticketId}</span>
                        </Typography>

                    </Box>
                </div>

                <div className="space-y-3">
                    <div className="text-sm text-gray-600 space-y-1">
                        <p><strong>Khách hàng:</strong> {customerName}</p>
                        <p><strong>Khu vực:</strong> [{zone ? zone.type : "N/A"}] {zone ? zone.name : "N/A"}</p>
                        <p><strong>Ghế:</strong> {seat.seatNumber}</p>
                        <p><strong>Thời gian:</strong> {format(new Date(event.time), "HH:mm - EEEE, dd/MM/yyyy", { locale: vi })}</p>
                        <p><strong>Địa điểm:</strong> {event.place.name}</p>
                    </div>
                </div>
            </Box>
        </Modal>
    );
}

// Component Thẻ vé
function TicketCard({ ticket, zone, onClick }: { ticket: Ticket, zone?: Zone, onClick: () => void }) {
    const event = ticket.event as Event;
    const eventSeat = ticket.eventSeat as EventSeat;
    const seat = eventSeat.seat as Seat;
    const booking = ticket.booking as Booking;

    const eventTime = new Date(event.time);
    const isPastEvent = eventTime < new Date();
    const getBadgeColor = () => {
        if (booking.status === "Cancelled" || booking.status === "Failed") return "bg-rose-600";
        if (booking.status === "Succeeded") {
            return isPastEvent ? "bg-amber-400" : "bg-emerald-600";
        }
        return "bg-gray-600";
    };

    const getStatusLabel = () => {
        if (booking.status === "Cancelled") return "Đã hủy";
        if (booking.status === "Failed") return "Thất bại";
        if (booking.status === "Succeeded") {
            return isPastEvent ? "Đã diễn ra" : "Sắp diễn ra";
        }
        return booking.status;
    };

    return (
        <div
            onClick={onClick}
            className="bg-white rounded-lg border border-gray-300 cursor-pointer 
                        transition-all duration-300 hover:shadow-lg
                        flex flex-col md:flex-row"
        >
            <div className="w-full md:w-64 h-32 md:h-auto flex-shrink-0">
                <Image
                    src={event.image}
                    alt={event.name}
                    width={128}
                    height={128}
                    className="rounded-t-lg md:rounded-l-lg md:rounded-t-none object-cover w-full h-40"
                />
            </div>

            {/* Thông tin */}
            <div className="flex-grow p-4 space-y-2">
                <div className="flex justify-between items-start">
                    <p className="font-semibold text-gray-800 line-clamp-2">{event.name}</p>
                    <span className={`text-xs font-bold uppercase rounded px-2 py-1 text-white whitespace-nowrap ${getBadgeColor()}`}>
                        {getStatusLabel()}
                    </span>
                </div>

                <div className="text-sm text-gray-600 space-y-1">
                    <div className="flex items-center gap-1">
                        <AccessTime sx={{ fontSize: 16 }} />
                        <span>{format(eventTime, "HH:mm - EEEE, dd/MM/yyyy", { locale: vi })}</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <MapPin size={16} />
                        <span>{event.place.name}, {event.place.address}, {event.place.city}</span>
                    </div>
                </div>

                <div className=" flex justify-between items-center">
                    <p className="text-sm font-semibold text-gray-700">
                        [{zone ? zone.type : "Zone ?"}] {zone ? zone.name : "Zone ?"} - Ghế {seat.seatNumber}
                    </p>
                    <p className="text-dark-pink font-semibold text-lg">
                        {ticket.price.toLocaleString("vi-VN")} VND
                    </p>
                </div>
            </div>
        </div>
    );
}

// Component chính
export default function MyTickets() {
    const { user } = useAuth();
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [allZones, setAllZones] = useState<Zone[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
    const [activeTab, setActiveTab] = useState(TICKET_TABS[0].value);
    // Lấy danh sách vé
    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = Cookies.get("token");
                if (!token) {
                    setError("Vui lòng đăng nhập.");
                    return;
                }

                const customerId = await getCustomerIdFromToken(token);
                const ticketsData = await getTicketsByCustomerAPI(customerId);
                setTickets(ticketsData);

                const stageIds = new Set<string>();
                ticketsData.forEach(t => {
                    const evt = t.event as any;
                    const sId = typeof evt.stage === 'object' ? evt.stage._id : evt.stage;
                    if (sId) stageIds.add(sId);
                });

                const zonesPromises = Array.from(stageIds).map(id => fetchZonesByStageId(id));
                const zonesResults = await Promise.all(zonesPromises);
                const flatZones = zonesResults.flat();
                setAllZones(flatZones);

            } catch (err) {
                console.error(err);
                setError("Không thể tải danh sách vé.");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);
    const findZoneForTicket = (ticket: Ticket) => {
        const eventSeat = ticket.eventSeat as EventSeat;
        const seat = eventSeat.seat as Seat;
        return allZones.find(z => z.seats.includes(seat._id));
    };

    const getTicketType = (ticket: Ticket) => {
        const booking = ticket.booking as Booking;
        const status = booking.status;
        const eventTime = new Date((ticket.event as Event).time);
        const now = new Date();

        if (status === "Cancelled" || status === "Failed") return "CANCELLED";
        if (status === "Succeeded") {
            if (eventTime > now) return "UPCOMING";
            return "PAST";
        }
        return "OTHER";
    };

    const filteredTickets = useMemo(() => {
        if (activeTab === "ALL") return tickets;
        return tickets.filter(ticket => getTicketType(ticket) === activeTab);
    }, [tickets, activeTab]);

    const getTabCount = (tabValue: string) => {
        if (tabValue === "ALL") return tickets.length;
        return tickets.filter(ticket => getTicketType(ticket) === tabValue).length;
    };

    if (loading)
        return (
            <div className="flex justify-center items-center h-60">
                <CircularProgress />
            </div>
        );
    if (error)
        return (
            <Typography color="error" className="text-center p-10">
                {error}
            </Typography>
        );

    return (
        <div>
            <div className="bg-white rounded-t-lg shadow-sm mb-2 border-b border-gray-200">
                <nav className="flex space-x-6 px-6 overflow-x-auto scrollbar-hide">
                    {TICKET_TABS.map((tab) => (
                        <button
                            key={tab.value}
                            onClick={() => setActiveTab(tab.value)}
                            className={`pt-8 pb-2 px-4 font-medium border-b-2 whitespace-nowrap transition-colors flex items-center
                                ${activeTab === tab.value
                                    ? "border-dark-pink text-dark-pink"
                                    : "border-transparent text-gray-800 hover:border-rose-300/50"
                                }`}
                        >
                            {tab.label}

                        </button>
                    ))}
                </nav>
            </div>

            {/* Danh sách vé */}
            <div className="space-y-2">
                {filteredTickets.length === 0 ? (
                    <Typography className="text-center text-gray-600 p-10 bg-white rounded-lg shadow-sm">
                        Không tìm thấy vé nào trong mục này.
                    </Typography>
                ) : (
                    filteredTickets.map((ticket) => {
                        const zone = findZoneForTicket(ticket);
                        return (
                            <TicketCard
                                key={ticket._id}
                                ticket={ticket}
                                zone={zone}
                                onClick={() => setSelectedTicket(ticket)}
                            />
                        );
                    })
                )}
            </div>

            {/* Modal */}
            {selectedTicket && user && (
                <TicketDetailModal
                    ticket={selectedTicket}
                    zone={findZoneForTicket(selectedTicket)}
                    customerName={user.name}
                    onClose={() => setSelectedTicket(null)}
                />
            )}
        </div>
    );
}