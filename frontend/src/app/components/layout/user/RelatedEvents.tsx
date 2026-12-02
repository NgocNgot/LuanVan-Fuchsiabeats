"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";

import { Event } from "@/types/Event";
import { fetchEvents } from "@/api/events";
import EventCard from "@/app/components/layout/user/EventCard";

interface RelatedEventsProps {
    currentEventId: string;
    eventType: string;
    city: string;
}

const MAX_RELATED_EVENTS = 8;

export default function RelatedEvents({
    currentEventId,
    eventType,
    city,
}: RelatedEventsProps) {
    const router = useRouter();
    const [relatedEvents, setRelatedEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;

        const loadRelatedEvents = async () => {
            try {
                setLoading(true);
                const [sameTypeAndCity, sameCity] = await Promise.all([
                    fetchEvents({ eventType, city }),
                    fetchEvents({ city }),
                ]);

                const combined: Event[] = [];
                const seenIds = new Set<string>([currentEventId]);

                const appendUnique = (list: Event[]) => {
                    for (const item of list) {
                        if (!item?._id || seenIds.has(item._id)) continue;
                        if (item.isPublished === false) continue;
                        seenIds.add(item._id);
                        combined.push(item);
                        if (combined.length >= MAX_RELATED_EVENTS) break;
                    }
                };

                // Ưu tiên sự kiện cùng eventType và cùng city trước
                appendUnique(sameTypeAndCity);
                // Nếu chưa đủ, bổ sung thêm các sự kiện cùng city
                if (combined.length < MAX_RELATED_EVENTS) {
                    appendUnique(sameCity);
                }

                if (isMounted) {
                    setRelatedEvents(combined);
                }
            } catch (error) {
                console.error("Error fetching related events:", error);
                if (isMounted) {
                    setRelatedEvents([]);
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        loadRelatedEvents();
        return () => {
            isMounted = false;
        };
    }, [currentEventId, eventType, city]);

    if (loading || relatedEvents.length === 0) {
        return null;
    }

    return (
        <div className="pt-10">
            <div className="flex items-center justify-between gap-2 sm:gap-4 w-full">
                <p className="text-start text-gray-800 font-rowdies text-lg sm:text-2xl md:text-3xl whitespace-nowrap">
                    Sự kiện liên quan
                </p>
                <div className="hidden sm:block flex-1 min-w-[16px] h-[3px] bg-gradient-to-r from-gray-800 via-[#C26C85] to-[#C26C85] rounded-full" />
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.9 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    onClick={() =>
                        router.push(`/events?city=${encodeURIComponent(city)}`)
                    }
                    className="border-2 border-dark-pink text-xs sm:text-base hover:bg-rose-300 hover:border-rose-300 hover:text-white text-dark-pink py-1.5 sm:py-2 px-3 sm:px-6 pr-2 sm:pr-3 rounded-full transition-colors whitespace-nowrap flex-shrink-0 cursor-pointer flex items-center"
                >
                    Xem thêm <KeyboardArrowRightIcon fontSize="small" />
                </motion.button>
            </div>
            <div className="mt-4">
                <Swiper
                    spaceBetween={16}
                    slidesPerView={1.15}
                    loop={relatedEvents.length > 4}
                    breakpoints={{
                        480: { slidesPerView: 1.5, spaceBetween: 16 },
                        640: { slidesPerView: 2, spaceBetween: 16 },
                        1024: { slidesPerView: 3, spaceBetween: 16 },
                        1280: { slidesPerView: 4, spaceBetween: 16 },
                    }}
                >
                    {relatedEvents.map((item) => (
                        <SwiperSlide key={item._id} className="h-auto pb-1">
                            <EventCard event={item} />
                        </SwiperSlide>
                    ))}
                </Swiper>
            </div>
        </div>
    );
}
