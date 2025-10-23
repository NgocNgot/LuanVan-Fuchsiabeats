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
            <div className="flex items-center gap-4 md:gap-20 px-4 md:px-30 pb-10 pt-4 overflow-hidden">
                {/* Title as Link */}
                <Link
                    href="/artists"
                    className="font-rowdies text-gray-800 text-3xl whitespace-nowrap transition-all duration-300 delay-150 hover:text-[#c26c85] hover:text-shadow-lg"
                >
                    Nghệ sĩ
                </Link>
                <div className="h-30 w-[2px] bg-gray-600"></div>

                {/* Artist Swiper */}
                <div className="flex-1 w-full overflow-hidden">
                    <Swiper
                        slidesPerView={2}
                        spaceBetween={2}
                        breakpoints={{
                            640: { slidesPerView: 3 },
                            768: { slidesPerView: 4 },
                            1024: { slidesPerView: 5 },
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
                                    className="relative rounded-2xl overflow-hidden cursor-pointer group m-2"
                                    whileHover={{ scale: 1.05 }}
                                    onClick={() => handleClick(artist.slug)}
                                >
                                    {artist.image && (
                                        <Image
                                            src={artist.image}
                                            alt={artist.name}
                                            width={200}
                                            height={200}
                                            className="w-full h-34 object-cover rounded-2xl"
                                        />
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center">
                                        <span className="text-white font-semibold text-sm pb-2">
                                            {artist.name}
                                        </span>
                                    </div>
                                </motion.div>
                            </SwiperSlide>
                        ))}
                    </Swiper>
                </div>
            </div>

            {/* Cửa hàng section */}
            <div className="grid grid-cols-1 gap-10 px-4 pb-10 md:grid-cols-12 md:gap-30 md:px-10">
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

                {/* Cột bên phải chiếm 4 cột */}
                <div className="md:col-span-4 flex flex-col items-start md:items-end justify-between">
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
