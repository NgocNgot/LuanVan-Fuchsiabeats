import Image from "next/image";
import Link from "next/link";
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import ShoppingCartRoundedIcon from '@mui/icons-material/ShoppingCartRounded';
import { motion } from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

import { Product } from "@/types/Product";

import { fetchProducts } from "@/api/products";
import { addToCartAPI } from "@/api/carts";
import { getCustomerIdFromToken } from "@/api/customers";

import LoginModal from "@/app/components/layout/user/LoginModal";
import RegisterModal from "@/app/components/layout/user/RegisterModal";

const AlbumList = () => {
    const [albums, setAlbums] = useState<Product[]>([]);
    const [addingId, setAddingId] = useState<string | null>(null);
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
    const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);

    const { user } = useAuth();
    const router = useRouter();

    useEffect(() => {
        const loadData = async () => {
            try {
                const products = await fetchProducts({ published: true });
                const filteredAlbums = products.filter(
                    (p) => p.category?.name === "Album" && p.category?._id === "68c2cb451130db08b088e327"
                );
                const sortedAlbums = filteredAlbums
                    .sort((a, b) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime())
                    .slice(0, 8);

                setAlbums(sortedAlbums);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        loadData();
    }, []);

    const handleAddToCart = async (album: Product) => {
        if (addingId || !album || album.stock === 0) return;
        setAddingId(album.id);
        const dispatchCartUpdateEvent = () => {
            window.dispatchEvent(new CustomEvent('cartUpdated', { detail: { openPopover: true } }));
        };

        if (!user) {
            const cart = JSON.parse(localStorage.getItem("cart") || "[]");
            const existingItem = cart.find((item: any) => item.productId === album.id);

            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({
                    productId: album.id,
                    quantity: 1,
                    name: album.name,
                    price: album.price,
                    image: album.images[0]?.url,
                });
            }

            localStorage.setItem("cart", JSON.stringify(cart));
            dispatchCartUpdateEvent();
            setAddingId(null);
            return;
        }

        const token = Cookies.get("token");
        if (!token) {
            console.error("User logged in but token not found.");
            setAddingId(null);
            return;
        }

        try {
            const customerId = await getCustomerIdFromToken(token);
            if (!customerId) {
                throw new Error("Could not identify customer.");
            }
            await addToCartAPI(customerId, album.id, 1, token);
            dispatchCartUpdateEvent();
        } catch (err) {
            console.error("Failed to add to cart:", err);
        } finally {
            setAddingId(null);
        }
    };

    const handleBuyNow = (album: Product) => {
        if (!album || album.stock === 0) return;

        if (user) {
            const itemToCheckout = {
                id: album.id,
                name: album.name,
                image: album.images[0]?.url || "/placeholder.png",
                quantity: 1,
                price: album.price,
                stock: album.stock,
                artist: album.artist ? { name: album.artist.name } : undefined,
            };
            sessionStorage.setItem('selectedCartItems', JSON.stringify([itemToCheckout]));
            router.push('/order');
        } else {
            setIsLoginModalOpen(true);
        }
    };

    return (
        <>
            <div className="relative pt-20 pb-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-10">
                    <Swiper
                        spaceBetween={20}
                        slidesPerView={1}
                        breakpoints={{
                            480: { slidesPerView: 1.5, spaceBetween: 16 },
                            640: { slidesPerView: 2, spaceBetween: 20 },
                            768: { slidesPerView: 2.5, spaceBetween: 20 },
                            1024: { slidesPerView: 4, spaceBetween: 24 },
                        }}
                        loop={true}
                    >

                        {albums.map((album) => (
                            <SwiperSlide key={album.id} className="h-auto">

                                <div className="relative flex flex-col h-full">
                                    {/* Ảnh */}
                                    <Link href={`/product/${album.slug}`} passHref>
                                        <motion.div
                                            animate={{ scale: 1, rotate: 0 }}
                                            exit={{ opacity: 0 }}
                                            transition={{ duration: 0.4 }}
                                            whileHover={{ scale: 1.08 }}
                                            whileTap={{ scale: 0.8 }}
                                            className="relative -mb-12 w-full flex justify-center z-20 mt-2"
                                        >
                                            <Image
                                                src={album.images[0]?.url || "/placeholder.png"}
                                                alt={album.name}
                                                width={200}
                                                height={200}
                                                className="rounded-3xl object-cover"
                                            />
                                        </motion.div>
                                    </Link>

                                    {/* Box thông tin */}
                                    <div className="relative -mt-24 w-full bg-pink-20 rounded-3xl p-6 pt-40 text-start hover:shadow-md duration-500 flex flex-col flex-grow min-h-[325px]">
                                        <h3 className="font-medium text-sm text-gray-800">
                                            {album.artist?.name} - [{album.name}]
                                        </h3>
                                        <p className="text-sm text-gray-500 mb-1">
                                            {album.detail?.format}
                                        </p>
                                        <p className="font-bold text-base text-gray-800 mb-1">
                                            {album.price.toLocaleString("vi-VN")} VND
                                        </p>
                                        <div className="flex space-x-2 w-full mt-auto">
                                            <motion.button
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.9 }}
                                                transition={{ type: "spring", stiffness: 300 }}
                                                onClick={() => handleBuyNow(album)}
                                                disabled={album.stock === 0}
                                                className="bg-dark-pink text-medium hover:bg-rose-300 text-white py-2 px-4 rounded-full flex-grow transition-colors"
                                            >
                                                Mua ngay
                                            </motion.button>
                                            <motion.button
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.9 }}
                                                transition={{ type: "spring", stiffness: 300 }}
                                                onClick={() => handleAddToCart(album)}
                                                disabled={addingId === album.id || album.stock === 0}
                                                className="border-2 border-dark-pink text-dark-pink py-2 px-8 hover:bg-rose-300 hover:border-rose-300 hover:text-white rounded-full transition-colors"
                                            >
                                                <ShoppingCartRoundedIcon />
                                            </motion.button>
                                        </div>
                                    </div>
                                </div>
                            </SwiperSlide>

                        ))}
                    </Swiper>
                </div>
            </div>
            <LoginModal
                open={isLoginModalOpen}
                onClose={() => setIsLoginModalOpen(false)}
                onOpenRegister={() => {
                    setIsLoginModalOpen(false);
                    setIsRegisterModalOpen(true);
                }}
            />
            <RegisterModal
                open={isRegisterModalOpen}
                onClose={() => setIsRegisterModalOpen(false)}
                onOpenLogin={() => {
                    setIsRegisterModalOpen(false);
                    setIsLoginModalOpen(true);
                }}
            />
        </>

    );
};

export default AlbumList;
