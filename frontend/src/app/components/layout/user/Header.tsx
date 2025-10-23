"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Slider } from "@/types/Slider";
import { fetchSliders } from "@/api/slider";

export default function Header() {
    const [sliders, setSliders] = useState<Slider[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const router = useRouter();

    const handleClick = (slug: string) => {
        router.push(`/product/${slug}`);
    };

    useEffect(() => {
        async function loadSliders() {
            try {
                const data = await fetchSliders();
                setSliders(data);
            } catch (error) {
                console.error("Error loading sliders:", error);
            }
        }
        loadSliders();
    }, []);

    // Tự động chuyển slide sau mỗi 5 giây
    useEffect(() => {
        if (sliders.length === 0) return;

        const interval = setInterval(() => {
            setCurrentIndex((prevIndex) => (prevIndex + 1) % sliders.length);
        }, 5000);

        return () => clearInterval(interval);
    }, [sliders]);

    if (sliders.length === 0) {
        return <div className="text-center py-20">Đang tải slider...</div>;
    }

    const currentSlider = sliders[currentIndex];

    return (
        <header className="relative w-full h-full overflow-hidden">
            {/* Element nền */}
            <div className="absolute top-35 left-0 w-full h-full z-10">
                <Image
                    src="https://pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev/element-4.png"
                    alt="Pink element"
                    fill
                    className="object-cover"
                />
            </div>

            {/* Nốt nhạc trang trí */}
            <div className="absolute top-3 right-[32%] z-20 hidden md:block">
                <Image
                    src="https://pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev/element-1.png"
                    alt="Music note"
                    width={414}
                    height={414}
                    className="w-auto h-auto"
                />
            </div>
            <div className="absolute top-0 right-[-1rem] hidden md:block">
                <Image
                    src="https://pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev/element-2.png"
                    alt="Music note"
                    width={80}
                    height={80}
                    className="w-auto h-auto"
                />
            </div>

            {/* Content Slider */}
            <div className="relative z-30 w-full h-[600px] flex items-start justify-center px-4 sm:px-8 md:px-12 lg:px-20">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentIndex}
                        className="flex flex-col md:flex-row items-start p-8 gap-12 w-full max-w-7xl"
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -50 }}
                        transition={{ duration: 0.5 }}
                    >
                        {/* Text */}
                        <div className="flex-1 text-center md:text-left text-gray-800 pt-10">
                            <h1 className="text-3xl font-bold mb-6">{currentSlider.title}</h1>
                            <p className="text-gray-700 leading-relaxed mb-6 max-w-xl">
                                {currentSlider.description}
                            </p>
                            <div className="flex gap-4 justify-center md:justify-start">
                                <motion.button
                                    className="px-8 py-3 rounded-full text-white bg-dark-pink font-semibold hover:bg-rose-300 transition-colors duration-300"
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    Mua ngay
                                </motion.button>

                                <motion.button
                                    className="px-8 py-3 rounded-full text-dark-pink border-2 border-dark-pink font-semibold hover:bg-rose-300 hover:border-rose-300 hover:text-white transition-colors duration-300"
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => handleClick(currentSlider.slug)}
                                >
                                    Xem chi tiết
                                </motion.button>

                            </div>
                        </div>

                        {/* Image */}
                        <div className="flex-1 w-full max-w-[400px] pt-4">
                            <motion.div
                                initial={{ scale: 0.8, rotate: -15 }}
                                animate={{ scale: 1, rotate: 0 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.6 }}
                                className="relative w-full aspect-square"
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.8 }}
                            >
                                <Image
                                    src={currentSlider.image}
                                    alt={currentSlider.title}
                                    fill
                                    className="object-contain"
                                />
                            </motion.div>
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>
        </header>
    );
}
