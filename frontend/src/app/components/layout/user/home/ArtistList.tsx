"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";

import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { Autoplay } from "swiper/modules";
import EastIcon from "@mui/icons-material/East";

import { fetchArtists } from "@/api/artists";
import { Artist } from "@/types/Artist";

export default function ArtistList() {
    const [artists, setArtists] = useState<Artist[]>([]);
    const router = useRouter();

    useEffect(() => {
        const loadArtists = async () => {
            try {
                const data = await fetchArtists();
                setArtists(data);
            } catch (error) {
                console.error("Error fetching artists:", error);
            }
        };
        loadArtists();
    }, []);

    const handleClick = (slug: string) => {
        router.push(`/shop?artistSlug=${slug}`);
    };

    return (
        <>
            {/* Nghệ sĩ section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 md:pb-12 pt-2 w-full">
                <div className="flex items-center gap-3 sm:gap-6 md:gap-8 w-full overflow-hidden">
                    {/* Title */}
                    <p className="font-rowdies text-gray-800 text-xl sm:text-2xl md:text-3xl whitespace-nowrap">
                        Nghệ sĩ
                    </p>
                    <div className="h-10 sm:h-14 md:h-18 w-[2px] bg-gray-300 flex-shrink-0"></div>

                    {/* Artist Swiper */}
                    <div className="flex-1 w-full overflow-hidden">
                        <Swiper
                            slidesPerView={2.3}
                            spaceBetween={8}
                            breakpoints={{
                                480: { slidesPerView: 3, spaceBetween: 10 },
                                640: { slidesPerView: 3.5, spaceBetween: 12 },
                                768: { slidesPerView: 4, spaceBetween: 14 },
                                1024: { slidesPerView: 5, spaceBetween: 16 },
                                1280: { slidesPerView: 6, spaceBetween: 16 },
                            }}
                            loop={true}
                            modules={[Autoplay]}
                            autoplay={{
                                delay: 2500,
                                disableOnInteraction: false,
                            }}
                            className="my-swiper"
                        >
                            {artists.map((artist) => (
                                <SwiperSlide key={artist.id}>
                                    <motion.div
                                        className="relative rounded-2xl overflow-hidden cursor-pointer group m-1 sm:m-1.5 shadow-xs hover:shadow-md transition-shadow"
                                        whileHover={{ scale: 1.05 }}
                                        onClick={() => handleClick(artist.slug)}
                                    >
                                        <Image
                                            src={artist.image || "/placeholder.png"}
                                            alt={artist.name}
                                            width={200}
                                            height={200}
                                            className="w-full h-28 sm:h-34 object-cover rounded-2xl group-hover:scale-105 transition-transform duration-300"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-90 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-2 px-2">
                                            <span className="text-white font-medium text-xs sm:text-sm text-center truncate w-full">
                                                {artist.name}
                                            </span>
                                        </div>
                                    </motion.div>
                                </SwiperSlide>
                            ))}
                        </Swiper>
                    </div>
                </div>
            </div>

            {/* Cửa hàng section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 pt-2 grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-8 lg:gap-16 xl:gap-24 items-stretch">
                {/* Ảnh 1 chiếm 7 cột */}
                <div className="md:col-span-7">
                    <Image
                        src="https://pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev/shop-1.png"
                        alt="Shop Vinyl"
                        width={800}
                        height={400}
                        className="w-full h-auto object-cover"
                    />
                </div>

                {/* Cột bên phải chiếm 5 cột */}
                <div className="md:col-span-5 flex flex-col items-start md:items-end justify-between">
                    {/* Title as Link */}
                    <Link
                        href="/shop"
                        className="font-rowdies text-gray-800 text-3xl whitespace-nowrap flex items-center gap-2 transition-all duration-300 delay-150 hover:text-[#c26c85] hover:text-shadow-lg"
                    >
                        Cửa hàng <EastIcon fontSize="large" />
                    </Link>

                    {/* Ảnh 2 */}
                    <div className="mt-4 w-full">
                        <Image
                            src="https://pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev/shop-2.png"
                            alt="Shop CD"
                            width={350}
                            height={350}
                            className="w-full h-auto object-cover"
                        />
                    </div>
                </div>
            </div>
        </>
    );
}
