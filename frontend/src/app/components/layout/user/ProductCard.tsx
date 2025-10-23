"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { useState } from "react";
import Cookies from "js-cookie";

import { Product } from "@/types/Product";
import { getCustomerIdFromToken } from "@/api/customers";
import { addToCartAPI } from "@/api/carts";

import ShoppingCartRoundedIcon from '@mui/icons-material/ShoppingCartRounded';

interface ProductCardProps {
    product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
    const [isAdding, setIsAdding] = useState(false);

    const isAccessory = product.category?.name === "Accessory";
    const format = product.detail?.format;
    const isSpecialFormat = (format === "Merchandise" || format === "Light stick");
    const shouldShowArtist = !(isAccessory && isSpecialFormat) && product.artist?.name;

    const handleAddToCart = async () => {
        if (isAdding || !product || product.stock === 0) return;
        setIsAdding(true);

        const token = Cookies.get("token");
        const dispatchCartUpdateEvent = () => {
            window.dispatchEvent(new CustomEvent('cartUpdated', { detail: { openPopover: true } }));
        };

        if (!token) {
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

    return (
        <div className="w-full h-[346px] flex flex-col bg-white rounded-2xl border border-gray-200 p-4 text-start">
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
                <div className="flex space-x-2 w-full">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.9 }}
                        transition={{ type: "spring", stiffness: 300 }}
                        className="bg-dark-pink hover:bg-rose-300 text-white font-medium py-2 px-4 rounded-full flex-grow transition-colors"
                    >
                        Mua ngay
                    </motion.button>
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={handleAddToCart}
                        disabled={isAdding || product.stock === 0}
                        transition={{ type: "spring", stiffness: 300 }}
                        className="border-2 border-dark-pink text-dark-pink py-2 px-4 hover:bg-rose-300 hover:border-rose-300 hover:text-white rounded-full transition-colors flex items-center justify-center"
                    >
                        <ShoppingCartRoundedIcon fontSize="small" />
                    </motion.button>
                </div>
            </div>

        </div>
    );
};

export default ProductCard;
