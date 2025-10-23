'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Swiper, SwiperSlide } from 'swiper/react';
import { FreeMode, Navigation, Thumbs } from 'swiper/modules';
import Grid from '@mui/material/Grid';

import 'swiper/css';
import 'swiper/css/free-mode';
import 'swiper/css/navigation';
import 'swiper/css/thumbs';

interface ImageItem {
    url: string;
    alt?: string;
}

interface ImageSliderProps {
    images: ImageItem[];
    productName: string;
}

const ImageSlider: React.FC<ImageSliderProps> = ({ images, productName }) => {
    const [thumbsSwiper, setThumbsSwiper] = useState<any>(null);

    if (!images || images.length === 0) {
        return (
            <div className="aspect-square bg-gray-200 flex items-center justify-center">
                Không có ảnh
            </div>
        );
    }

    return (
        <div className="w-full">
            <Grid container spacing={4}>
                {/* Main Slider */}
                <Grid size={9}>
                    <Swiper
                        style={
                            {
                                '--swiper-navigation-color': '#C26C85',
                                '--swiper-pagination-color': '#C26C85',
                            } as React.CSSProperties
                        }
                        loop={true}
                        spaceBetween={10}
                        navigation={true}
                        thumbs={{ swiper: thumbsSwiper }}
                        modules={[FreeMode, Navigation, Thumbs]}
                        className="mySwiper2 w-full aspect-square shadow-md"
                    >
                        {images.map((image, index) => (
                            <SwiperSlide key={index}>
                                <Image
                                    src={image.url}
                                    alt={image.alt || `${productName} - Ảnh ${index + 1}`}
                                    fill
                                    style={{ objectFit: 'cover' }}
                                    sizes="(max-width: 1024px) 100vw, 60vw"
                                    priority={index === 0}
                                />
                            </SwiperSlide>
                        ))}
                    </Swiper>
                </Grid>

                {/* Thumbnail Slider */}
                <Grid size={3}>
                    <div className="max-w-[490px] mx-auto">
                        <Swiper
                            onSwiper={setThumbsSwiper}
                            direction="vertical"
                            loop={true}
                            spaceBetween={10}
                            slidesPerView="auto"
                            freeMode={true}
                            watchSlidesProgress={true}
                            modules={[FreeMode, Navigation, Thumbs]}
                            className="mySwiper h-[490px]"
                        >
                            {images.map((image, index) => (
                                <SwiperSlide
                                    key={index}
                                    className="!w-[104px] !h-[104px] opacity-90 hover:opacity-100 hover:shadow-md transition duration-300 cursor-pointer overflow-hidden border-2 border-transparent swiper-slide-thumb-active:opacity-100 swiper-slide-thumb-active:border-pink-600"
                                >
                                    <div className="relative w-[104px] h-[104px] ">
                                        <Image
                                            src={image.url}
                                            alt={image.alt || `${productName} - Thumbnail ${index + 1}`}
                                            fill
                                            style={{ objectFit: 'cover' }}
                                        />
                                    </div>
                                </SwiperSlide>
                            ))}
                        </Swiper>
                    </div>
                </Grid>
            </Grid>
        </div>
    );
};

export default ImageSlider;
