"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';

const cities = [
    {
        id: 1,
        name: "Tp. Hồ Chí Minh",
        image: "https://pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev/tpHCM.jpg"
    },
    {
        id: 2,
        name: "Hà Nội",
        image: "https://pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev/Ho-Hoan-Kiem-Ha-Noi.jpg"
    },
    {
        id: 3,
        name: "Đà Lạt",
        image: "https://pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev/DaLat.jpg"
    },
    {
        id: 5,
        name: "Khác",
        image: "https://pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev/VietNam.jpg"
    },
];

const CityList = () => {
    return (
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 md:pb-12 w-full">
            <div className="flex items-center justify-between gap-3 sm:gap-4 w-full">
                <p className="text-start text-gray-800 font-rowdies text-xl sm:text-2xl md:text-3xl whitespace-nowrap">
                    Địa điểm sự kiện
                </p>
                <div className="flex-1 h-[3px] bg-gradient-to-r from-gray-800 via-[#C26C85] to-[#C26C85] rounded-full hidden sm:block" />

                <Link href="/events" passHref>
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.9 }}
                        transition={{ type: "spring", stiffness: 300 }}
                        className="border-2 border-dark-pink text-xs sm:text-sm md:text-base hover:bg-rose-300 hover:border-rose-300 hover:text-white text-dark-pink py-1.5 sm:py-2 px-3 sm:px-6 rounded-full transition-colors whitespace-nowrap flex items-center gap-1 flex-shrink-0"
                    >
                        Xem thêm <KeyboardArrowRightIcon fontSize="small" />
                    </motion.button>
                </Link>
            </div>
            <div className="mt-4 sm:mt-6 w-full">
                <Swiper
                    spaceBetween={16}
                    slidesPerView={1.25}
                    breakpoints={{
                        480: { slidesPerView: 1.6, spaceBetween: 14 },
                        640: { slidesPerView: 2, spaceBetween: 16 },
                        768: { slidesPerView: 3, spaceBetween: 16 },
                        1024: { slidesPerView: 4, spaceBetween: 18 },
                    }}
                >
                    {cities.map((city) => (
                        <SwiperSlide key={city.id}>
                            <Link
                                href={city.name === "Khác" ? "/events" : `/events?city=${encodeURIComponent(city.name)}`}
                                passHref
                                className="cursor-pointer block"
                            >
                                <div className="relative group w-full h-[220px] sm:h-[260px] md:h-[280px] lg:h-[300px] rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-shadow">
                                    <Image
                                        src={city.image}
                                        alt={city.name}
                                        fill
                                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                                    />
                                    {/* Overlay */}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent flex items-end justify-center p-4 sm:p-5 group-hover:from-black/90 transition-colors">
                                        <p className="text-white text-lg sm:text-xl md:text-2xl font-bold drop-shadow-md group-hover:scale-105 transition-transform duration-300">
                                            {city.name}
                                        </p>
                                    </div>
                                </div>
                            </Link>
                        </SwiperSlide>
                    ))}
                </Swiper>
            </div>
        </div>
    );
};

export default CityList;


