import Image from "next/image";
import { motion } from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';

const cities = [
    {
        id: 1,
        name: "TP Hồ Chí Minh",
        image: "https://pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev/tpHCM.jpg"
    },
    {
        id: 2,
        name: "Hà Nội",
        image: "https://pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev/tpHCM.jpg"
    },
    {
        id: 3,
        name: "Đà Nẵng",
        image: "https://pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev/tpHCM.jpg"
    },
    {
        id: 4,
        name: "Cần Thơ",
        image: "https://pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev/tpHCM.jpg"
    },
    {
        id: 5,
        name: "Hải Phòng",
        image: "https://pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev/tpHCM.jpg"
    },
];

const CityList = () => {
    return (
        <div className="relative px-10 pb-10">
            <div className="flex items-center gap-4 w-full">
                <p className="text-start text-gray-800 font-rowdies text-3xl whitespace-nowrap">
                    Địa điểm sự kiện
                </p>
                <div className="flex-1 h-[3px] bg-gradient-to-r from-gray-800 via-[#C26C85] to-[#C26C85] rounded-full" />

                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.9 }}
                    transition={{ type: "spring", stiffness: 300 }}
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
                        1024: { slidesPerView: 4 },
                    }}
                >
                    {cities.map((city) => (
                        <SwiperSlide key={city.id}>
                            <div className="relative group w-full h-[280px] rounded-2xl overflow-hidden">
                                <Image
                                    src={city.image}
                                    alt={city.name}
                                    fill
                                    className="object-cover"
                                />
                                {/* Overlay */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center">
                                    <p className="text-white text-lg font-bold mb-4">
                                        {city.name}
                                    </p>
                                </div>
                            </div>
                        </SwiperSlide>
                    ))}
                </Swiper>
            </div>
        </div>
    );
};

export default CityList;
