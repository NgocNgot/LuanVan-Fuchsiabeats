"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { getEventBySlug } from "@/api/events";
import { fetchZonesByStageId } from "@/api/zones";
import { fetchEventSeatsByEventId } from "@/api/eventSeats";

import { Event } from "@/types/Event";
import { Zone } from "@/types/Zone";
import { EventSeat } from "@/types/EventSeat";

import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { motion } from "framer-motion";
import { Calendar, MapPin } from "lucide-react";
import Breadcrumb from "@/app/components/layout/user/Breadcrumb";
import RelatedEvents from "@/app/components/layout/user/RelatedEvents";

function EventTicket({ event }: { event: Event }) {
    const router = useRouter();
    const eventTime = new Date(event.time);
    const formattedDateTime = format(eventTime, "HH:mm - EEEE, 'ngày' dd/MM/yyyy", {
        locale: vi,
    });
    const isEventPassed = new Date() > eventTime;
    const handleBuyNowClick = () => {
        if (!isEventPassed) {
            router.push(`/event/${event.slug}/stage`);
        }
    };

    return (
        <div className="relative flex flex-col lg:grid lg:grid-cols-5 lg:min-h-[428px] rounded-xl lg:rounded-none overflow-hidden lg:overflow-visible">
            <div
                className="relative lg:col-span-2 p-5 sm:p-6 lg:pl-8 lg:py-10 flex flex-col bg-gray-700 text-white lg:[mask-image:radial-gradient(circle_at_0_50%,transparent_7px,black_4.5px)] lg:[mask-repeat:repeat-y] lg:[mask-size:auto_24px]"
            >
                <h1 className="text-xl sm:text-2xl font-bold mb-4 lg:mb-6">
                    [{event.eventType}] - {event.name}
                </h1>

                <div className="space-y-3 text-gray-200 mb-6 text-sm sm:text-base">
                    <div className="flex items-center gap-2">
                        <Calendar size={18} className="text-rose-300 flex-shrink-0" />
                        <span>{formattedDateTime}</span>
                    </div>
                    <div className="flex items-start gap-2">
                        <MapPin size={20} className="text-rose-300 mt-0.5 flex-shrink-0" />
                        <div>
                            <span className="font-semibold">{event.place.name}</span>
                            <p className="text-sm text-gray-400">{event.place.address}, {event.place.city}</p>
                        </div>
                    </div>
                </div>
                <motion.button
                    whileHover={!isEventPassed ? { scale: 1.05 } : {}}
                    whileTap={!isEventPassed ? { scale: 0.9 } : {}}
                    transition={{ type: "spring", stiffness: 300 }}
                    onClick={handleBuyNowClick}
                    className={`mt-auto w-full py-3 px-4 rounded-lg transition-colors ${isEventPassed
                        ? "bg-gray-500 text-gray-300 cursor-not-allowed"
                        : "bg-dark-pink text-white hover:bg-rose-300 cursor-pointer"
                        }`}
                >
                    {isEventPassed ? "SỰ KIỆN ĐÃ DIỄN RA" : "MUA VÉ NGAY"}
                </motion.button>
                <div className="absolute top-4 bottom-4 right-0 translate-x-2/5 w-[4px] hidden lg:block
                                bg-[repeating-linear-gradient(to_bottom,theme(colors.white)_0,theme(colors.white)_10px,transparent_5px,transparent_16px)]"
                ></div>
            </div>

            <div
                className="lg:col-span-3 relative aspect-[16/10] sm:aspect-[16/9] lg:aspect-auto lg:min-h-[428px] overflow-hidden lg:[mask-image:radial-gradient(circle_at_100%_50%,transparent_7px,black_4.5px)] lg:[mask-repeat:repeat-y] lg:[mask-size:auto_24px]"
            >
                <Image
                    src={event.image}
                    alt={event.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    priority
                />
            </div>
            <div className="bg-white absolute top-0 left-2/5 -translate-y-1/2 -translate-x-1/2 w-14 h-14 rounded-full hidden lg:block"></div>
            <div className="absolute bottom-0 left-2/5 translate-y-1/2 -translate-x-1/2 w-14 h-14 rounded-full bg-white hidden lg:block"></div>
        </div>
    );
}

function EventDescription({ description }: { description: string[] }) {
    const isUrl = (str: string) => str.startsWith("http");
    const { texts, images } = description.reduce<{ texts: string[]; images: string[] }>(
        (acc, item) => {
            if (isUrl(item)) {
                acc.images.push(item);
            } else {
                acc.texts.push(item);
            }
            return acc;
        },
        { texts: [], images: [] }
    );

    return (
        <div className="">
            <h2 className="text-base text-gray-800 font-bold mb-4 border-b-2 border-dark-pink inline-block">Thông tin sự kiện</h2>
            <div className="prose max-w-none text-gray-700 text-sm">
                {texts.map((item, index) => (
                    <p key={`text-${index}`}>{item}</p>
                ))}

                {images.map((item, index) => (
                    <div
                        key={`image-${index}`}
                        className="w-full my-6 rounded-lg overflow-hidden bg-gray-50 flex justify-center"
                    >
                        <Image
                            src={item}
                            alt={`Mô tả sự kiện ${index + 1}`}
                            width={0}
                            height={0}
                            sizes="100vw"
                            className="w-full h-auto rounded-lg object-contain"
                        />
                    </div>
                ))}

            </div>
        </div>
    );
}

interface ZoneCardProps {
    zone: Zone;
    eventSeats: EventSeat[];
    onClick: () => void;
    isEventPassed: boolean;
}
function ZoneCard({ zone, eventSeats, onClick, isEventPassed }: ZoneCardProps) {
    const totalSeats = eventSeats.length;
    const availableSeats = eventSeats.filter(seat => !seat.isBooked).length;
    const isSoldOut = availableSeats === 0 && totalSeats > 0;
    const isClickDisabled = isSoldOut || isEventPassed;
    let containerClasses = "flex justify-between gap-3 text-sm items-center p-4 transition-colors ";
    if (isSoldOut) {
        containerClasses += "opacity-60 cursor-not-allowed bg-gray-600";
    } else if (isEventPassed) {
        containerClasses += "cursor-default";
    } else {
        containerClasses += "cursor-pointer hover:bg-gray-600";
    }
    return (
        <div
            onClick={!isClickDisabled ? onClick : undefined}
            className={containerClasses}
        >

            <h3 className="font-semibold uppercase text-white flex-1 min-w-0">
                {zone.type ? `[${zone.type}] - ` : ''}{zone.name}
            </h3>

            <div className="flex-shrink-0 whitespace-nowrap">
                {isEventPassed ? (
                    <span className="text-gray-300 font-semibold">{zone.price.toLocaleString("vi-VN")} đ</span>
                ) : isSoldOut ? (
                    <span className="text-pink">Đã bán hết</span>
                ) : (
                    <span className="font-semibold text-dark-pink">
                        {zone.price.toLocaleString("vi-VN")} đ
                    </span>
                )}
            </div>
        </div>
    );
}


export default function EventDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { user } = useAuth();
    const slug = params.slug as string;

    const [event, setEvent] = useState<Event | null>(null);
    const [zones, setZones] = useState<Zone[]>([]);
    const [eventSeats, setEventSeats] = useState<EventSeat[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (slug) {
            const loadEvent = async () => {
                try {
                    setLoading(true);
                    const eventData = await getEventBySlug(slug);
                    setEvent(eventData);
                    if (eventData.zones && Array.isArray(eventData.zones)) {
                        const zonesData = eventData.zones as Zone[];
                        zonesData.sort((a, b) => b.price - a.price);
                        setZones(zonesData);
                    } else {
                        setZones([]);
                    }
                    const eventSeatsData = await fetchEventSeatsByEventId(eventData._id);
                    setEventSeats(eventSeatsData);
                } catch (err: any) {
                    setError(err.message || "Không thể tải sự kiện.");
                } finally {
                    setLoading(false);
                }
            };
            loadEvent();
        }
    }, [slug]);

    if (loading) {
        return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-20 text-center">Đang tải...</div>;
    }
    if (error) {
        return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-20 text-center text-red-500">{error}</div>;
    }
    if (!event) {
        return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-20 text-center">Không tìm thấy sự kiện.</div>;
    }
    const isEventPassed = new Date() > new Date(event.time);
    const breadcrumbItems = [
        { name: "Sự kiện", href: "/events" },
        { name: event.name, href: `/event/${event.slug}` },
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 text-gray-800 mb-12 bg-white">
            <Breadcrumb items={breadcrumbItems} />
            <div className="mt-3 lg:mt-6">
                <EventTicket event={event} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-6 mt-8 lg:mt-10">
                <div className="lg:col-span-2">
                    <EventDescription description={event.description} />
                </div>

                <div id="zones-section" className="lg:col-span-1">
                    <h2 className="text-base text-gray-800 font-bold mb-4 border-b-2 border-dark-pink inline-block">Chọn loại vé</h2>
                    {zones.length > 0 ? (
                        <div className="bg-gray-700 rounded-lg overflow-hidden">
                            <div className="divide-y divide-gray-500">
                                {zones.map(zone => {
                                    const zoneSeatIds = zone.seats.map((s: any) =>
                                        (typeof s === 'object' && s !== null) ? s._id : s
                                    );

                                    const seatsForZone = eventSeats.filter(es => {
                                        const seatIdInEvent = (typeof es.seat === 'object' && es.seat !== null)
                                            ? es.seat._id
                                            : es.seat;

                                        return zoneSeatIds.includes(seatIdInEvent);
                                    });

                                    return (
                                        <ZoneCard
                                            key={zone._id}
                                            zone={zone}
                                            eventSeats={seatsForZone}
                                            isEventPassed={isEventPassed}
                                            onClick={() => router.push(`/event/${event.slug}/stage`)}
                                        />
                                    );
                                })}
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white rounded-xl shadow-sm p-6 text-center text-gray-500">
                            Thông tin vé cho sự kiện này chưa được mở bán.
                        </div>
                    )}
                </div>
            </div>

            <RelatedEvents
                currentEventId={event._id}
                eventType={event.eventType}
                city={event.place.city}
            />
        </div>
    );
}