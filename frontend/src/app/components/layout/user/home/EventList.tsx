"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import { fetchEvents } from "@/api/events";
import { Event } from "@/types/Event";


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
        <div className="px-10 pb-10">
            <div className="flex items-center gap-4 w-full">
                <p className="text-start text-gray-800 font-rowdies text-3xl whitespace-nowrap">
                    Sự kiện nổi bật
                </p>
                <div className="flex-1 h-[3px] bg-gradient-to-r from-gray-800 via-[#C26C85] to-[#C26C85] rounded-full" />

                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.9 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    onClick={handleClick}
                    className="border-2 border-dark-pink text-medium hover:bg-rose-300 hover:border-rose-300 hover:text-white text-dark-pink py-2 px-6 pr-3 rounded-full transition-colors"
                >
                    Xem thêm <KeyboardArrowRightIcon />
                </motion.button>
            </div>
            <div className="grid grid-cols-3 grid-rows-4 gap-4 w-full overflow-hidden mt-4 h-[480px]">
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
                            className={`relative rounded-lg overflow-hidden cursor-pointer group ${gridClasses}`}
                        >
                            <Link href={`/event/${ev.slug}`} passHref>
                                <Image
                                    src={`${ev.image}?w=400&h=300&fit=crop&auto=format`}
                                    alt={ev.name}
                                    fill
                                    className="object-cover transition-transform duration-600 group-hover:scale-106"
                                />
                            </Link>
                        </div>
                    );
                })}
            </div>
        </div>

    );
}
