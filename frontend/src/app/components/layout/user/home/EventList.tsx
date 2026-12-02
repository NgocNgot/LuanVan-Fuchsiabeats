"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import { fetchEvents } from "@/api/events";
import { Event } from "@/types/Event";


import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";

export default function EventList() {
    const [events, setEvents] = useState<Event[]>([]);
    const router = useRouter();
    const handleClick = () => {
        router.push("/events");
    };
    useEffect(() => {
        fetchEvents().then(setEvents);
    }, []);

    const firstFiveEvents = events.slice(0, 5);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 md:pb-12 w-full">
            <div className="flex items-center justify-between gap-3 sm:gap-4 w-full">
                <p className="text-start text-gray-800 font-rowdies text-xl sm:text-2xl md:text-3xl whitespace-nowrap">
                    Sự kiện nổi bật
                </p>
                <div className="flex-1 h-[3px] bg-gradient-to-r from-gray-800 via-[#C26C85] to-[#C26C85] rounded-full hidden sm:block" />

                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.9 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    onClick={handleClick}
                    className="border-2 border-dark-pink text-xs sm:text-sm md:text-base hover:bg-rose-300 hover:border-rose-300 hover:text-white text-dark-pink py-1.5 sm:py-2 px-3 sm:px-6 rounded-full transition-colors whitespace-nowrap flex items-center gap-1 flex-shrink-0"
                >
                    Xem thêm <KeyboardArrowRightIcon fontSize="small" />
                </motion.button>
            </div>

            {/* Mobile View: Swiper slider */}
            <div className="md:hidden mt-4">
                <Swiper
                    spaceBetween={14}
                    slidesPerView={1.25}
                    breakpoints={{
                        480: { slidesPerView: 1.6, spaceBetween: 14 }
                    }}
                >
                    {firstFiveEvents.map((ev) => (
                        <SwiperSlide key={ev._id}>
                            <Link href={`/event/${ev.slug}`} passHref>
                                <div className="relative w-full h-[240px] rounded-2xl overflow-hidden shadow-sm group">
                                    <Image
                                        src={`${ev.image}?w=600&h=400&fit=crop&auto=format`}
                                        alt={ev.name}
                                        fill
                                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4">
                                        <p className="text-white font-bold text-sm sm:text-base line-clamp-2">{ev.name}</p>
                                    </div>
                                </div>
                            </Link>
                        </SwiperSlide>
                    ))}
                </Swiper>
            </div>

            {/* Desktop View: Bento Grid */}
            <div className="hidden md:grid grid-cols-3 grid-rows-4 gap-4 w-full overflow-hidden mt-6 h-[480px]">
                {firstFiveEvents.map((ev, index) => {
                    let gridClasses = "";
                    if (index === 0) {
                        gridClasses = "col-start-1 row-span-3";
                    } else if (index === 1) {
                        gridClasses = "col-start-2 row-span-2";
                    } else if (index === 2) {
                        gridClasses = "col-start-3 row-span-4";
                    } else if (index === 3) {
                        gridClasses = "col-start-1 row-start-4 row-span-1";
                    } else if (index === 4) {
                        gridClasses = "col-start-2 row-start-3 row-span-2";
                    }

                    return (
                        <div
                            key={ev._id}
                            className={`relative rounded-2xl overflow-hidden cursor-pointer group ${gridClasses}`}
                        >
                            <Link href={`/event/${ev.slug}`} passHref className="block w-full h-full relative">
                                <Image
                                    src={`${ev.image}?w=400&h=300&fit=crop&auto=format`}
                                    alt={ev.name}
                                    fill
                                    className="object-cover transition-transform duration-600 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                                    <p className="text-white font-bold text-sm line-clamp-1">{ev.name}</p>
                                </div>
                            </Link>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
