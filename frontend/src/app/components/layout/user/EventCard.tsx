// @/app/components/layout/user/EventCard.tsx
"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Event } from "@/types/Event";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { MapPin, Calendar } from "lucide-react";

interface EventCardProps {
    event: Event;
}

const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" as const } },
    exit: { opacity: 0, y: 20, transition: { duration: 0.3 } },
};

export default function EventCard({ event }: EventCardProps) {
    const eventTime = new Date(event.time);
    const formattedDateTime = format(eventTime, "HH:mm - dd/MM/yyyy", {
        locale: vi,
    });

    return (
        <Link href={`/event/${event.slug}`} passHref>
            <motion.div
                variants={itemVariants}
                layout
                className="border border-gray-200 rounded-xl overflow-hidden group transition-shadow hover:shadow-md flex flex-col"
            >
                {/* Hình ảnh */}
                <div className="relative w-full aspect-[5/3] overflow-hidden">
                    <Image
                        src={event.image}
                        alt={event.name}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        sizes="(max-width: 640px) 100vw, 50vw"
                        priority
                    />
                </div>
                {/* Thông tin */}
                <div className="px-4 py-2 pb-4 flex flex-col flex-grow">
                    <h3
                        className="font-semibold text-gray-800 transition-colors line-clamp-2"
                        title={event.name}
                    >
                        [{event.eventType}] - {event.name}
                    </h3>
                    <div className="mt-auto pt-2 space-y-1">
                        <div className="text-sm font-medium text-dark-pink flex items-center gap-1">
                            <Calendar size={14} className="flex-shrink-0" />
                            <span>{formattedDateTime}</span>
                        </div>
                        <div className="text-sm text-gray-600 flex items-center gap-1">
                            <MapPin size={14} className="flex-shrink-0" />
                            <span className="truncate" title={event.place.name}>{event.place.name}</span>
                        </div>
                    </div>
                </div>

            </motion.div>

        </Link>

    );
}