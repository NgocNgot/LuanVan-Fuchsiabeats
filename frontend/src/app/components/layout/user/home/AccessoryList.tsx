import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { fetchProducts } from "@/api/products";
import { Product } from "@/types/Product";
import ProductCard from "../ProductCard";
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';

const AccessoryList = () => {
    const [accessories, setAccessories] = useState<Product[]>([]);
    const router = useRouter();

    const handleClick = () => {
        router.push("/shop?categoryName=Accessory");
    };

    useEffect(() => {
        const loadData = async () => {
            try {
                const products = await fetchProducts({ published: true });
                const filteredAccessories = products.filter(
                    (p) => p.category?.name === "Accessory" && p.category?._id === "68c2cb6e1130db08b088e328"
                );
                const sortedAccessories = filteredAccessories
                    .sort((a, b) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime())
                    .slice(0, 10);
                setAccessories(sortedAccessories);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        loadData();
    }, []);

    return (
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 md:pb-12 w-full">
            <div className="flex items-center justify-between gap-3 sm:gap-4 w-full">
                <p className="text-start text-gray-800 font-rowdies text-xl sm:text-2xl md:text-3xl whitespace-nowrap">
                    Vật phẩm và phụ kiện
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

            <div className="mt-4 sm:mt-6 w-full">
                <Swiper
                    spaceBetween={16}
                    slidesPerView={1.3}
                    breakpoints={{
                        360: { slidesPerView: 1.3, spaceBetween: 12 },
                        480: { slidesPerView: 2, spaceBetween: 14 },
                        640: { slidesPerView: 2.5, spaceBetween: 16 },
                        768: { slidesPerView: 3, spaceBetween: 16 },
                        1024: { slidesPerView: 4, spaceBetween: 18 },
                        1280: { slidesPerView: 5, spaceBetween: 20 },
                    }}
                    loop={true}
                >
                    {accessories.map((item) => (
                        <SwiperSlide key={item.id} className="h-auto">
                            <ProductCard product={item} />
                        </SwiperSlide>
                    ))}
                </Swiper>
            </div>
        </div>
    );
};

export default AccessoryList;
