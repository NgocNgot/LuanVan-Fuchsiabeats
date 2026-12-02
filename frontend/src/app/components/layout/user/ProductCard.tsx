"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { useAuth } from "@/context/AuthContext";

import { Product } from "@/types/Product";
import { getCustomerIdFromToken } from "@/api/customers";
import { addToCartAPI } from "@/api/carts";
import LoginModal from "@/app/components/layout/user/LoginModal";
import RegisterModal from "@/app/components/layout/user/RegisterModal";

import ShoppingCartRoundedIcon from '@mui/icons-material/ShoppingCartRounded';

interface ProductCardProps {
    product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
    const [isAdding, setIsAdding] = useState(false);
    const router = useRouter();
    const { user } = useAuth();

    const isAccessory = product.category?.name === "Accessory";
    const format = product.detail?.format;
    const isSpecialFormat = (format === "Merchandise" || format === "Light stick");
    const shouldShowArtist = !(isAccessory && isSpecialFormat) && product.artist?.name;

    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
    const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);

    const handleAddToCart = async () => {
        if (isAdding || !product || product.stock === 0) return;
        setIsAdding(true);

        const token = Cookies.get("token");
        const dispatchCartUpdateEvent = () => {
            window.dispatchEvent(new CustomEvent('cartUpdated', { detail: { openPopover: true } }));
        };

        if (!user) {
            const cart = JSON.parse(localStorage.getItem("cart") || "[]");
            const existingItem = cart.find((item: any) => item.productId === product.id);

            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({
                    productId: product.id,
                    quantity: 1,
                    name: product.name,
                    price: product.price,
                    image: product.images[0]?.url,
                });
            }

            localStorage.setItem("cart", JSON.stringify(cart));
            dispatchCartUpdateEvent();
            setIsAdding(false);
            return;
        }

        if (!token) {
            console.error("User logged in but token not found.");
            setIsAdding(false);
            return;
        }

        try {
            const customerId = await getCustomerIdFromToken(token);
            if (!customerId) {
                throw new Error("Could not identify customer.");
            }
            await addToCartAPI(customerId, product.id, 1, token);
            dispatchCartUpdateEvent();
        } catch (err) {
            console.error("Failed to add to cart:", err);
        } finally {
            setIsAdding(false);
        }
    };

    const handleBuyNow = () => {
        if (!product || product.stock === 0) return;

        // Kiểm tra đăng nhập
        if (user) {
            // Đã đăng nhập -> đi tới trang order
            const itemToCheckout = {
                id: product.id,
                name: product.name,
                image: product.images[0]?.url || "/placeholder.png",
                quantity: 1,
                price: product.price,
                stock: product.stock,
                artist: product.artist ? { name: product.artist.name } : undefined,
            };
            sessionStorage.setItem('selectedCartItems', JSON.stringify([itemToCheckout]));
            router.push('/order');
        } else {
            // Chưa đăng nhập -> mở modal
            setIsLoginModalOpen(true);
        }
    };

    return (
        <>
            <div className="w-full h-full min-h-[310px] sm:min-h-[346px] flex flex-col bg-white rounded-2xl border border-gray-200 p-3 sm:p-4 text-start">
                <Link href={`/product/${product.slug}`} passHref>
                    {/* Ảnh */}
                    <motion.div
                        className="flex justify-center mb-4"
                        whileHover={{ scale: 1.08 }}
                        transition={{ duration: 0.3 }}
                    >
                        <Image
                            src={product.images[0]?.url || "/placeholder.png"}
                            alt={product.name}
                            width={180}
                            height={180}
                            className="object-contain rounded-lg"
                        />
                    </motion.div>

                    {/* Thông tin */}
                    <h3 className="font-medium text-sm text-gray-800 mb-1 line-clamp-2">
                        {shouldShowArtist && `[${product.artist.name}] - `} {product.name}
                        {product.detail?.version && product.detail.version !== 1 && (
                            <> VER.{product.detail.version}</>
                        )}
                    </h3>

                </Link>
                <div className="mt-auto">
                    <p className="font-bold text-base text-gray-800 mb-2">
                        {product.price.toLocaleString("vi-VN")} VND
                    </p>
                    {/* Nút */}
                    <div className="flex gap-1.5 sm:gap-2 w-full">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.9 }}
                            transition={{ type: "spring", stiffness: 300 }}
                            onClick={handleBuyNow}
                            disabled={product.stock === 0}
                            className="bg-dark-pink hover:bg-rose-300 text-white text-xs sm:text-sm font-medium py-2 px-2.5 sm:px-4 rounded-full flex-1 min-w-0 whitespace-nowrap transition-colors cursor-pointer"
                        >
                            Mua ngay
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={handleAddToCart}
                            disabled={isAdding || product.stock === 0}
                            transition={{ type: "spring", stiffness: 300 }}
                            className="border-2 border-dark-pink text-dark-pink py-2 px-2.5 sm:px-3.5 hover:bg-rose-300 hover:border-rose-300 hover:text-white rounded-full transition-colors flex items-center justify-center flex-shrink-0 cursor-pointer"
                        >
                            <ShoppingCartRoundedIcon fontSize="small" />
                        </motion.button>
                    </div>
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

export default ProductCard;
