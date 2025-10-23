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
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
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
        <div className="relative px-10 pb-10">
            <div className="flex items-center gap-4 w-full">
                <p className="text-start text-gray-800 font-rowdies text-3xl whitespace-nowrap">
                    Vật phẩm và phụ kiện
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
            <div className="container mt-4">
                <Swiper
                    spaceBetween={16}
                    slidesPerView={1}
                    breakpoints={{
                        640: { slidesPerView: 2 },
                        1024: { slidesPerView: 5 },
                    }}
                    loop={true}
                >
                    {accessories.map((item) => (
                        <SwiperSlide key={item.id} className="grid grid-cols-5 gap-4">
                            <ProductCard product={item} />
                        </SwiperSlide>
                    ))}

                </Swiper>
            </div>
        </div>
    );
};

export default AccessoryList;
