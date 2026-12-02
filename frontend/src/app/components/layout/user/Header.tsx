"use client";

import Image from "next/image";
import { useState, useEffect, useRef, useCallback, WheelEvent } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, PanInfo } from "framer-motion";
import { Slider } from "@/types/Slider";
import { fetchSliders } from "@/api/slider";

export default function Header() {
    const [sliders, setSliders] = useState<Slider[]>([]);
    const [[currentIndex, direction], setSlideState] = useState<[number, number]>([0, 1]);
    const router = useRouter();
    const isDraggingRef = useRef(false);
    const wheelCooldownRef = useRef(false);

    const handleClick = (slug: string) => {
        if (isDraggingRef.current) return;
        router.push(`/product/${slug}`);
    };

    const goToNext = useCallback(() => {
        if (sliders.length <= 1) return;
        setSlideState(([prev]) => [(prev + 1) % sliders.length, 1]);
    }, [sliders.length]);

    const goToPrev = useCallback(() => {
        if (sliders.length <= 1) return;
        setSlideState(([prev]) => [(prev - 1 + sliders.length) % sliders.length, -1]);
    }, [sliders.length]);

    const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
        if (info.offset.x < -50 || info.velocity.x < -300) {
            goToNext();
        } else if (info.offset.x > 50 || info.velocity.x > 300) {
            goToPrev();
        }
        setTimeout(() => {
            isDraggingRef.current = false;
        }, 150);
    };

    const handleWheel = (e: WheelEvent<HTMLElement>) => {
        if (sliders.length <= 1 || wheelCooldownRef.current) return;
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY)
            ? e.deltaX
            : e.shiftKey
                ? e.deltaY
                : 0;

        if (Math.abs(delta) > 20) {
            wheelCooldownRef.current = true;
            if (delta > 0) {
                goToNext();
            } else {
                goToPrev();
            }
            setTimeout(() => {
                wheelCooldownRef.current = false;
            }, 500);
        }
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

    // Tự động chuyển slide sau mỗi 5 giây (reset khi người dùng tự chuyển)
    useEffect(() => {
        if (sliders.length <= 1) return;

        const interval = setInterval(() => {
            setSlideState(([prev]) => [(prev + 1) % sliders.length, 1]);
        }, 5000);

        return () => clearInterval(interval);
    }, [sliders.length, currentIndex]);

    if (sliders.length === 0) {
        return (
            <header className="relative w-full min-h-[460px] md:h-[540px] lg:h-[600px] bg-white overflow-hidden flex items-center justify-center">
                <div className="absolute bottom-[-110px] sm:bottom-[-120px] md:bottom-auto md:top-35 left-0 w-full h-[440px] sm:h-[480px] md:h-full z-10 pointer-events-none">
                    <Image
                        src="https://pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev/element-4.png"
                        alt="Pink element"
                        fill
                        sizes="100vw"
                        className="object-cover 2xl:object-fill"
                        priority
                    />
                </div>
                <div className="relative z-20 text-center py-20 text-gray-500">Đang tải slider...</div>
            </header>
        );
    }

    const currentSlider = sliders[currentIndex];

    return (
        <header
            onWheel={handleWheel}
            className="relative w-full h-full lg:h-[600px] bg-white overflow-hidden select-none"
        >
            {/* Element nền */}
            <div className="absolute bottom-[-110px] sm:bottom-[-120px] md:bottom-auto md:top-35 left-0 w-full h-[440px] sm:h-[480px] md:h-full z-10 pointer-events-none">
                <Image
                    src="https://pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev/element-4.png"
                    alt="Pink element"
                    fill
                    sizes="100vw"
                    className="object-cover 2xl:object-fill"
                    priority
                />
            </div>

            {/* Nốt nhạc trang trí */}
            <div className="pointer-events-none absolute inset-0 max-w-[1440px] mx-auto z-20 hidden md:block">
                <div className="absolute md:top-4 md:right-[24%] lg:top-3 lg:right-[32%]">
                    <Image
                        src="https://pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev/element-1.png"
                        alt="Music note"
                        width={414}
                        height={414}
                        className="md:w-[270px] lg:w-[414px] h-auto"
                        priority
                    />
                </div>
            </div>
            <div className="absolute top-0 right-[-1rem] z-20 hidden md:block pointer-events-none">
                <Image
                    src="https://pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev/element-2.png"
                    alt="Music note"
                    width={80}
                    height={80}
                    className="md:w-14 lg:w-20 h-auto"
                    priority
                />
            </div>

            {/* Content Slider */}
            <div className="relative z-30 w-full md:h-[540px] lg:h-[600px] flex items-start justify-center px-4 sm:px-8 md:px-12 lg:px-20 pt-4 pb-24 sm:pb-28 md:pt-0 md:pb-0">
                <AnimatePresence mode="wait" custom={direction}>
                    <motion.div
                        key={currentIndex}
                        className="flex flex-col md:flex-row items-center md:items-start p-2 sm:p-6 lg:p-8 gap-6 md:gap-8 lg:gap-12 w-full max-w-7xl cursor-grab active:cursor-grabbing touch-pan-y"
                        initial={{ opacity: 0, x: direction * 60 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -direction * 60 }}
                        transition={{ duration: 0.45 }}
                        drag={sliders.length > 1 ? "x" : false}
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.25}
                        onDragStart={() => {
                            isDraggingRef.current = true;
                        }}
                        onDragEnd={handleDragEnd}
                    >
                        {/* Text */}
                        <div className="flex-1 text-center md:text-left text-gray-800 pt-2 md:pt-6 lg:pt-10">
                            <h1 className="text-2xl sm:text-3xl font-bold mb-4 lg:mb-6">
                                {currentSlider.title}
                            </h1>
                            <p className="text-sm sm:text-base text-gray-700 leading-relaxed mb-6 max-w-xl mx-auto md:mx-0">
                                {currentSlider.description}
                            </p>
                            <div className="flex gap-4 justify-center md:justify-start">
                                <motion.button
                                    className="px-8 py-2.5 lg:px-9 lg:py-3 rounded-full text-dark-pink border-2 border-dark-pink font-semibold hover:bg-rose-300 hover:border-rose-300 hover:text-white transition-colors duration-300 bg-white/80 md:bg-transparent cursor-pointer"
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => handleClick(currentSlider.slug)}
                                >
                                    Khám phá ngay
                                </motion.button>
                            </div>
                        </div>

                        {/* Image */}
                        <div className="flex-1 w-full max-w-[240px] sm:max-w-[300px] md:max-w-[310px] lg:max-w-[400px] pt-2 lg:pt-4">
                            <motion.div
                                initial={{ scale: 0.8, rotate: -15 }}
                                animate={{ scale: 1, rotate: 0 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.6 }}
                                className="relative w-full aspect-square cursor-pointer"
                                whileHover={{ scale: 1.06 }}
                                whileTap={{ scale: 0.96 }}
                                onClick={() => handleClick(currentSlider.slug)}
                            >
                                <Image
                                    src={currentSlider.image}
                                    alt={currentSlider.title}
                                    fill
                                    sizes="(max-width: 768px) 240px, (max-width: 1024px) 310px, 400px"
                                    className="object-contain pointer-events-none"
                                    draggable={false}
                                    priority
                                />
                            </motion.div>
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>
        </header>
    );
}
