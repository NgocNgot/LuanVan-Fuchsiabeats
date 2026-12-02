"use client";

import { useEffect, useState, useRef, use } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { getProductBySlug, getRelatedProducts } from "@/api/products";
import Breadcrumb from "@/app/components/layout/user/Breadcrumb";
import ProductCard from "@/app/components/layout/user/ProductCard";
import LoginModal from "@/app/components/layout/user/LoginModal";
import RegisterModal from "@/app/components/layout/user/RegisterModal";
import { ProductPageVoucher } from "@/app/components/layout/user/VoucherTicket";

import { addToCartAPI } from "@/api/carts";
import { getCustomerIdFromToken } from "@/api/customers";
import { useAuth } from "@/context/AuthContext";

import Image from 'next/image';
import ImageSlider from "../ImageSlider";
import { Grid, Stack } from '@mui/material';

import { motion } from "framer-motion";
import { Plus, Minus } from "lucide-react";
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import ShoppingCartRoundedIcon from '@mui/icons-material/ShoppingCartRounded';
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";

function SpotifyEmbed({ src }: { src: string }) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [height, setHeight] = useState<number>(152);

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;

        const updateHeight = () => {
            const width = el.clientWidth;
            // Spotify's 152px album embed collapses its internal card below ~500px width,
            // leaving blank space at the bottom; 80px is Spotify's exact compact bar height.
            setHeight(width > 0 && width < 500 ? 80 : 152);
        };

        updateHeight();
        const observer = new ResizeObserver(updateHeight);
        observer.observe(el);

        return () => {
            observer.disconnect();
        };
    }, []);

    return (
        <div ref={containerRef} className="w-full">
            <iframe
                data-testid="embed-iframe"
                src={src}
                width="100%"
                height={height}
                frameBorder="0"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                allowFullScreen
                loading="lazy"
                style={{ height: `${height}px` }}
                className="block w-full"
            />
        </div>
    );
}

export default function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const router = useRouter();
    const { user } = useAuth();
    const [product, setProduct] = useState<any>(null);
    const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [isAdding, setIsAdding] = useState(false);

    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
    const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);

    const { slug } = use(params);
    useEffect(() => {
        const fetchProduct = async () => {
            if (!slug) return;
            const data = await getProductBySlug(slug);
            if (!data) return;
            setProduct(data);

            const related = await getRelatedProducts(data.id);
            setRelatedProducts(related);
            setLoading(false);
        };
        fetchProduct();
    }, [slug]);

    if (loading || !product) return <div>Loading...</div>;

    const breadcrumbItems = [
        { name: product.category?.name || "Sản phẩm", href: `/shop?categoryName=${product.category?.name}` },
        { name: product.name, href: `/product/${product.slug}` },
    ];

    const isAccessory = product.category?.name === "Accessory";
    const format = product.detail?.format;
    const isSpecialFormat = (format === "Merchandise" || format === "Light stick");
    const shouldShowArtist = !(isAccessory && isSpecialFormat) && product.artist?.name;

    const handleAddToCart = async () => {
        if (isAdding || !product) return;
        setIsAdding(true);

        const token = Cookies.get("token");
        const dispatchCartUpdateEvent = () => {
            window.dispatchEvent(new CustomEvent('cartUpdated', { detail: { openPopover: true } }));
        };
        // Người dùng chưa đăng nhập
        if (!user) {
            const cart = JSON.parse(localStorage.getItem("cart") || "[]");

            const existingItem = cart.find((item: any) => item.productId === product.id);
            if (existingItem) {
                existingItem.quantity += quantity;
            } else {
                cart.push({
                    productId: product.id,
                    quantity,
                    name: product.name,
                    price: product.price,
                    image: product.images[0]?.url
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

        // Người dùng đã đăng nhập
        try {
            const customerId = await getCustomerIdFromToken(token);
            if (!customerId) {
                throw new Error("Không thể xác định được khách hàng.");
            }
            await addToCartAPI(customerId, product.id, quantity, token);
            dispatchCartUpdateEvent();
        } catch (err) {
            console.error(err);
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
                quantity: quantity, // Lấy từ state
                price: product.price,
                stock: product.stock,
                artist: product.artist ? { name: product.artist.name } : undefined,
            };

            sessionStorage.setItem(
                "selectedCartItems",
                JSON.stringify([itemToCheckout])
            );
            router.push("/order");
        } else {
            // Chưa đăng nhập -> mở modal
            setIsLoginModalOpen(true);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pb-10">
            <Breadcrumb items={breadcrumbItems} />
            <Grid container>
                <Grid size={{ xs: 12, md: 6 }}>
                    <ImageSlider
                        images={product.images || []}
                        productName={product.name}
                    />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }} sx={{ pl: { xs: 0, md: 4 }, pt: { xs: 3, md: 0 } }}>
                    <Stack spacing={1}>
                        <h1 className="text-2xl sm:text-3xl font-bold uppercase text-gray-800">{shouldShowArtist && `${product.artist.name} - `}{product.name}</h1>
                        <p className="text-2xl sm:text-3xl text-dark-pink font-bold">
                            {product.price.toLocaleString("vi-VN")} VND
                        </p>

                        {/* Thông tin chi tiết */}
                        <div className="flex gap-2">
                            <ul className="text-gray-700 text-sm space-y-1">
                                {product.detail?.format && <li>Loại sản phẩm: <span className="font-semibold text-gray-800">{product.detail.format}</span></li>}
                                {product.detail?.version && <li>Phiên bản: <span className="font-semibold text-gray-800">{product.detail.version}</span></li>}
                                <li>Ngày phát hành: <span className="font-semibold text-gray-800">{new Date(product.releaseDate).toLocaleDateString("vi-VN")}</span></li>
                                <li>Tình trạng: <span className={`font-semibold ${product.stock > 0 ? "text-emerald-600" : "text-red-600"}`}>{product.stock > 0 ? "Còn hàng" : "Hết hàng"}</span></li>
                            </ul>
                        </div>

                        <div className="flex gap-2 items-center">
                            <span className="text-gray-800 text-sm">Số lượng:</span>
                            <div className="flex items-center border border-gray-800 rounded-full">
                                <button
                                    className="p-1 py-3 px-3 text-gray-800 hover:bg-gray-100 rounded-l-full disabled:opacity-50"
                                    disabled={quantity <= 1}
                                    onClick={() => setQuantity(prev => Math.max(prev - 1, 1))}
                                >
                                    <Minus size={16} />
                                </button>
                                <span className="px-4 text-gray-800">{quantity}</span>
                                <button
                                    className="p-1 py-3 px-3 text-gray-800 hover:bg-gray-100 rounded-r-full disabled:opacity-50"
                                    disabled={quantity >= product.stock}
                                    onClick={() => setQuantity(prev => Math.min(prev + 1, product.stock))}
                                >
                                    <Plus size={16} />
                                </button>
                            </div>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-3 font-medium">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.9 }}
                                transition={{ type: "spring", stiffness: 300 }}
                                onClick={handleBuyNow}
                                disabled={product.stock === 0}
                                className="bg-dark-pink text-white px-6 sm:px-8 lg:px-10 py-2.5 rounded-full hover:bg-rose-300 whitespace-nowrap justify-center cursor-pointer">
                                MUA NGAY
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.9 }}
                                transition={{ type: "spring", stiffness: 300 }}
                                onClick={handleAddToCart}
                                disabled={isAdding || product.stock === 0}
                                className="flex items-center justify-center text-dark-pink border-2 border-dark-pink px-6 py-2 rounded-full hover:bg-rose-300 hover:border-rose-300 hover:text-white whitespace-nowrap cursor-pointer"
                            >
                                <ShoppingCartRoundedIcon className="mr-1.5" fontSize="small" />
                                {isAdding ? "ĐANG THÊM..." : "THÊM VÀO GIỎ HÀNG"}
                            </motion.button>

                        </div>
                        <div className="text-sm  pt-3">
                            <h2 className="text-base text-gray-700 font-bold mb-2 border-b-2 border-dark-pink inline-block">Mô tả sản phẩm</h2>
                            <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">{product.description}</p>
                        </div>
                    </Stack>
                </Grid>
            </Grid>
            <Grid container spacing={5}>
                <Grid size={{ xs: 12, md: 6 }}>
                    {product.detail?.components?.length > 0 && (
                        <div>
                            {product.detail?.components.map((compUrl: string, idx: number) => (
                                <div key={idx} className="w-full">
                                    <Image
                                        src={compUrl}
                                        alt={`Component ${idx + 1}`}
                                        width={800}
                                        height={0}
                                        className="rounded-xl shadow-md w-full h-auto object-contain"
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                    <div className="space-y-5">
                        {product.detail?.trackList?.length > 0 && (
                            <div>
                                <h2 className="text-base text-gray-700 font-bold mb-3 border-b-2 border-dark-pink inline-block">
                                    Tracklist
                                </h2>
                                <ol className="columns-1 sm:columns-2 text-gray-800 space-y-2">
                                    {product.detail.trackList.map((track: string, idx: number) => (
                                        <li key={idx} className="break-inside-avoid flex items-start text-sm">
                                            <span className="mr-1 text-gray-800">{idx + 1}.</span>
                                            <span className="flex-1">{track}</span>
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        )}
                        {product.detail?.spotifyEmbed && (
                            <SpotifyEmbed src={product.detail.spotifyEmbed} />
                        )}
                        {product.detail?.youtubeVideo && (
                            <div className="mb-8">
                                <div className="relative w-full aspect-video">
                                    <iframe
                                        src={product.detail.youtubeVideo}
                                        title="YouTube video"
                                        frameBorder="0"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                        referrerPolicy="strict-origin-when-cross-origin"
                                        allowFullScreen
                                        className="absolute inset-0 w-full h-full rounded-xl shadow-xl"
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                </Grid>
            </Grid>
            <div className="pt-10">
                <div className="flex items-center justify-between gap-2 sm:gap-4 w-full">
                    <p className="text-start text-gray-800 font-rowdies text-lg sm:text-2xl md:text-3xl whitespace-nowrap">
                        Sản phẩm liên quan
                    </p>
                    <div className="hidden sm:block flex-1 min-w-[16px] h-[3px] bg-gradient-to-r from-gray-800 via-[#C26C85] to-[#C26C85] rounded-full" />
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.9 }}
                        transition={{ type: "spring", stiffness: 300 }}
                        onClick={() => router.push(`/shop?categoryName=${product.category?.name}`)}
                        className="border-2 border-dark-pink text-xs sm:text-base hover:bg-rose-300 hover:border-rose-300 hover:text-white text-dark-pink py-1.5 sm:py-2 px-3 sm:px-6 pr-2 sm:pr-3 rounded-full transition-colors whitespace-nowrap flex-shrink-0 cursor-pointer"
                    >
                        Xem thêm <KeyboardArrowRightIcon fontSize="small" />
                    </motion.button>
                </div>
                <div className="mt-4">
                    <Swiper
                        spaceBetween={16}
                        slidesPerView={1.2}
                        loop={true}
                        breakpoints={{
                            480: { slidesPerView: 1.8 },
                            640: { slidesPerView: 2 },
                            768: { slidesPerView: 3 },
                            1024: { slidesPerView: 5 },
                        }}
                    >
                        {relatedProducts.map((item) => (
                            <SwiperSlide key={item.id} className="h-auto">
                                <ProductCard product={item} />
                            </SwiperSlide>
                        ))}
                    </Swiper>
                </div>
            </div>
            <ProductPageVoucher />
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
        </div>
    );
}