"use client";

import React, {
    useEffect,
    useState,
    useMemo,
    useRef,
} from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getEventBySlug } from "@/api/events";
import { getStageById } from "@/api/stages";
import { fetchZonesByStageId } from "@/api/zones";
import { fetchEventSeatsByEventId } from "@/api/eventSeats";

import { Event } from "@/types/Event";
import { Zone } from "@/types/Zone";
import { Seat } from "@/types/Seat";
import { EventSeat } from "@/types/EventSeat";
import { Stage } from "@/types/Stage";

import Breadcrumb from "@/app/components/layout/user/Breadcrumb";
import Stage3DViewer, { SceneConfig } from "./Stage3DViewer";

import { motion } from "framer-motion";
import {
    Alert,
    Button,
    CircularProgress,
} from "@mui/material";

const findZoneForSeat = (seatId: string, zones: Zone[]) => {
    return zones.find(z => z.seats.includes(seatId)); // Check xem ID ghế có trong mảng seats của Zone không
};

function CheckoutBar({
    selectedEventSeats,
    zones,
    onCheckout,
    onClear,
}: {
    selectedEventSeats: EventSeat[];
    zones: Zone[];
    onCheckout: () => void;
    onClear: () => void;
}) {
    const { total, count } = useMemo(() => {
        let c = selectedEventSeats.length;
        let t = selectedEventSeats.reduce((acc, es) => {
            const seat = es.seat as Seat;
            const zone = findZoneForSeat(seat._id, zones);
            const price = zone?.price || 0;
            return acc + price;
        }, 0);
        return { total: t, count: c };
    }, [selectedEventSeats, zones]);

    if (count === 0) return null;

    return (
        <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="fixed bottom-4 left-1/2 -translate-x-1/2 w-11/12 md:w-auto md:min-w-[500px] bg-gray-800 text-white p-4 rounded-xl shadow-lg z-50 flex items-center justify-between gap-4"
        >
            <div>
                <p className="font-semibold">{count} vé đã chọn</p>
                <p className="text-lg font-bold text-dark-pink">
                    {total.toLocaleString("vi-VN")} VND
                </p>
            </div>
            <Button
                variant="outlined"
                onClick={onClear}
                size="small"
                sx={{ color: "white", borderColor: "gray", "&:hover": { borderColor: "white" } }}
            >
                Bỏ chọn
            </Button>
            <Button
                variant="contained"
                onClick={onCheckout}
                sx={{ bgcolor: "#C26C85", "&:hover": { bgcolor: "#FDA4AF" } }}
            >
                Thanh toán
            </Button>
        </motion.div>
    );
}

export default function EventStagePage() {
    const params = useParams();
    const router = useRouter();
    const { user } = useAuth();
    const slug = params.slug as string;

    const [event, setEvent] = useState<Event | null>(null);
    const [sceneConfig, setSceneConfig] = useState<SceneConfig | null>(null);
    const [zones, setZones] = useState<Zone[]>([]);
    const [eventSeats, setEventSeats] = useState<EventSeat[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [checkoutError, setCheckoutError] = useState<string | null>(null);
    const [infoSeat, setInfoSeat] = useState<EventSeat | null>(null);
    const [selectedEventSeats, setSelectedEventSeats] = useState<EventSeat[]>([]);

    const stageContainerRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (slug) {
            const loadEventData = async () => {
                try {
                    setLoading(true);
                    setError(null);
                    setCheckoutError(null);

                    const eventData = await getEventBySlug(slug);
                    setEvent(eventData);

                    const stageId = typeof eventData.stage === "object" ? (eventData.stage as any)?._id : eventData.stage;

                    if (stageId) {
                        // 2. Lấy Stage Model
                        const stageData = await getStageById(stageId);
                        if (stageData.modelUrl) {
                            const response = await fetch(stageData.modelUrl);
                            const configData: SceneConfig = await response.json();
                            setSceneConfig(configData);
                        }
                        // 3. Lấy Zones (Quan trọng: Zone chứa mảng seat IDs)
                        const zonesData = await fetchZonesByStageId(stageId);
                        setZones(zonesData);
                    }

                    // 4. Lấy EventSeats (Chỉ chứa Seat info, không có Zone info)
                    const eventSeatsData = await fetchEventSeatsByEventId(eventData._id);
                    setEventSeats(eventSeatsData);

                } catch (err: any) {
                    setError(err.message || "Không thể tải dữ liệu sự kiện.");
                } finally {
                    setLoading(false);
                }
            };
            loadEventData();
        }
    }, [slug]);

    useEffect(() => {
        if (!loading && stageContainerRef.current) {
            stageContainerRef.current.scrollIntoView({
                behavior: 'auto',
                block: 'start'
            });
        }
    }, [loading]);

    const handleShowSeatInfo = (eventSeat: EventSeat | null) => {
        setInfoSeat(eventSeat);
    };

    const handleSelectEventSeat = (eventSeat: EventSeat) => {
        setSelectedEventSeats((prev) => {
            const isSelected = prev.some((s) => s._id === eventSeat._id);
            if (isSelected) {
                return prev.filter((s) => s._id !== eventSeat._id);
            } else {
                return [...prev, eventSeat];
            }
        });
        handleShowSeatInfo(eventSeat);
    };

    const handleCheckout = () => {
        setCheckoutError(null);
        if (!user) {
            setCheckoutError("Vui lòng đăng nhập để tiếp tục đặt vé.");
            return;
        }
        if (selectedEventSeats.length === 0) {
            setCheckoutError("Bạn chưa chọn vé nào.");
            return;
        }
        sessionStorage.setItem("selectedSeats", JSON.stringify(selectedEventSeats));
        sessionStorage.setItem("bookingEventId", event!._id);
        router.push("/booking");
    };

    const handleClearSelection = () => {
        setSelectedEventSeats([]);
    };

    if (loading) {
        return (
            <div className="container mx-auto px-10 py-20 text-center">
                <CircularProgress /> Đang tải...
            </div>
        );
    }
    if (error) {
        return (
            <div className="container mx-auto px-10 py-20 text-center">
                <Alert severity="error">{error}</Alert>
            </div>
        );
    }
    if (!event || !sceneConfig) {
        return (
            <div className="container mx-auto px-10 py-20 text-center">
                Không tìm thấy thông tin sự kiện hoặc sân khấu.
            </div>
        );
    }

    const breadcrumbItems = [
        { name: "Sự kiện", href: "/events" },
        { name: event.name, href: `/event/${event.slug}` },
        { name: "Đặt vé", href: `/event/${event.slug}/stage` },
    ];

    return (
        <div className="container mx-auto px-10 text-gray-800">
            <Breadcrumb items={breadcrumbItems} />
            <div ref={stageContainerRef} className="mt-4">
                {checkoutError && (
                    <Alert severity="error" className="mb-4">
                        {checkoutError}
                    </Alert>
                )}

                <Stage3DViewer
                    sceneConfig={sceneConfig}
                    eventSeats={eventSeats}
                    zones={zones}
                    selectedEventSeats={selectedEventSeats}
                    onSelectEventSeat={handleSelectEventSeat}
                    infoSeat={infoSeat}
                    onShowInfo={handleShowSeatInfo}
                />
            </div>

            <CheckoutBar
                selectedEventSeats={selectedEventSeats}
                zones={zones}
                onCheckout={handleCheckout}
                onClear={handleClearSelection}
            />
        </div>
    );
}