"use client";

import { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { useAuth } from "@/context/AuthContext";
import {
    getCartByCustomer,
    updateCartItemAPI,
    removeCartItemAPI,
} from "@/api/carts";
import { getCustomerIdFromToken } from "@/api/customers";
import { fetchProducts } from "@/api/products";

import Breadcrumb from "@/app/components/layout/user/Breadcrumb";
import LoginModal from "@/app/components/layout/user/LoginModal";
import RegisterModal from "@/app/components/layout/user/RegisterModal";
import { Checkbox, Button, CircularProgress } from "@mui/material";
import DeleteIcon from '@mui/icons-material/Delete';
import { Plus, Minus, X } from "lucide-react";
import { motion } from "framer-motion";

interface CartItemDisplay {
    id: string;
    name: string;
    slug: string;
    image: string;
    quantity: number;
    price: number;
    stock: number;
    artist?: { name: string };
}

export default function CartPage() {
    const { user, isLoading: authIsLoading } = useAuth();
    const [cartItems, setCartItems] = useState<CartItemDisplay[]>([]);
    const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
    const [dataLoading, setDataLoading] = useState(true);

    const router = useRouter();
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
    const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);

    // Lấy dữ liệu giỏ hàng và thông tin stock sản phẩm
    useEffect(() => {
        if (authIsLoading) return;

        const loadCart = async () => {
            setDataLoading(true);
            try {
                const allProducts = await fetchProducts();
                const token = Cookies.get("token");
                let items: any[] = [];

                if (user && token) {
                    const customerId = await getCustomerIdFromToken(token);
                    if (customerId) {
                        const cartData = await getCartByCustomer(customerId, token);
                        items = cartData.data.items.map((item: any) => ({
                            productId: item.product._id,
                            quantity: item.quantity,
                        }));
                    }
                } else {
                    items = JSON.parse(localStorage.getItem("cart") || "[]");
                }

                const formattedCart = items
                    .map(item => {
                        const productDetails = allProducts.find(p => p.id === item.productId);
                        if (!productDetails) return null;

                        return {
                            id: productDetails.id,
                            name: productDetails.name,
                            slug: productDetails.slug,
                            image: productDetails.images[0]?.url || "/placeholder.png",
                            quantity: item.quantity,
                            price: productDetails.price,
                            stock: productDetails.stock,
                            artist: productDetails.artist ? { name: productDetails.artist.name } : undefined,
                        } as CartItemDisplay;
                    })
                    .filter((item): item is CartItemDisplay => item !== null);

                setCartItems(formattedCart);
                setSelectedItems(new Set(formattedCart.map(item => item.id)));

            } catch (error) {
                console.error("Failed to load cart:", error);
                setCartItems([]);
            } finally {
                setDataLoading(false);
            }
        };

        loadCart();
    }, [user, authIsLoading]);


    // Chọn/Bỏ chọn một sản phẩm
    const handleSelectItem = (itemId: string) => {
        const newSelection = new Set(selectedItems);
        if (newSelection.has(itemId)) {
            newSelection.delete(itemId);
        } else {
            newSelection.add(itemId);
        }
        setSelectedItems(newSelection);
    };

    // Chọn/Bỏ chọn tất cả
    const handleSelectAll = () => {
        if (selectedItems.size === cartItems.length && cartItems.length > 0) {
            setSelectedItems(new Set());
        } else {
            setSelectedItems(new Set(cartItems.map(item => item.id)));
        }
    };

    // Cập nhật số lượng
    const handleQuantityChange = async (itemId: string, newQuantity: number) => {
        const item = cartItems.find(p => p.id === itemId);
        if (!item || newQuantity < 0 || newQuantity > item.stock) return;

        const token = Cookies.get("token");
        const customerId = token ? await getCustomerIdFromToken(token) : null;
        if (newQuantity === 0) {
            setCartItems(prev => prev.filter(p => p.id !== itemId));
        } else {
            setCartItems(prev => prev.map(p => p.id === itemId ? { ...p, quantity: newQuantity } : p));
        }

        try {
            if (user && customerId && token) {
                if (newQuantity > 0) {
                    await updateCartItemAPI(customerId, itemId, newQuantity, token);
                } else {
                    await removeCartItemAPI(customerId, itemId, token);
                }
            } else {
                let localCart = JSON.parse(localStorage.getItem("cart") || "[]");
                if (newQuantity > 0) {
                    localCart = localCart.map((p: any) => p.productId === itemId ? { ...p, quantity: newQuantity } : p);
                } else {
                    localCart = localCart.filter((p: any) => p.productId !== itemId);
                }
                localStorage.setItem("cart", JSON.stringify(localCart));
            }
            window.dispatchEvent(new CustomEvent('cartUpdated'));
        } catch (error) {
            console.error("Failed to update quantity:", error);
        }
    };

    // Xóa các sản phẩm đã chọn
    const handleRemoveSelected = async () => {
        const itemsToRemove = cartItems.filter(item => selectedItems.has(item.id));
        const remainingItems = cartItems.filter(item => !selectedItems.has(item.id));

        setCartItems(remainingItems);
        setSelectedItems(new Set());

        const token = Cookies.get("token");
        const customerId = token ? await getCustomerIdFromToken(token) : null;

        try {
            if (user && customerId && token) {
                for (const item of itemsToRemove) {
                    await removeCartItemAPI(customerId, item.id, token);
                }
            } else {
                const newLocalCart = remainingItems.map(item => ({ productId: item.id, quantity: item.quantity, ...item }));
                localStorage.setItem("cart", JSON.stringify(newLocalCart));
            }
            window.dispatchEvent(new CustomEvent('cartUpdated'));
        } catch (error) {
            console.error("Failed to remove selected items:", error);
        }
    };

    // Tính toán tổng tiền
    const { subtotal, shipping, total } = useMemo(() => {
        const subtotal = cartItems
            .filter(item => selectedItems.has(item.id))
            .reduce((sum, item) => sum + item.price * item.quantity, 0);

        const shipping = subtotal > 0 ? 20000 : 0;
        const total = subtotal + shipping;
        return { subtotal, shipping, total };
    }, [cartItems, selectedItems]);

    if (authIsLoading || dataLoading) {
        return <div className="container mx-auto flex justify-center items-center h-96"><CircularProgress sx={{ color: "#C26C85" }} /></div>;
    }

    const handleCheckout = () => {
        if (user) {
            const itemsToCheckout = cartItems.filter(item => selectedItems.has(item.id));
            sessionStorage.setItem('selectedCartItems', JSON.stringify(itemsToCheckout));
            router.push('/order');
        } else {
            setIsLoginModalOpen(true);
        }
    };

    return (
        <div className="container mx-auto px-10 text-gray-800">
            <Breadcrumb items={[{ name: "Giỏ hàng", href: "/cart" }]} />

            {cartItems.length === 0 ? (
                <div className="text-center mb-4 p-6">
                    <h1 className="text-2xl font-semibold mb-4 text-gray-700">Giỏ hàng của bạn đang trống</h1>
                    <Link href="/shop" passHref>
                        <Button variant="contained" sx={{ backgroundColor: "#C26C85", borderRadius: '999px', py: 1, px: 3, "&:hover": { backgroundColor: "#FDA4AF" } }}>
                            Tiếp tục mua sắm
                        </Button>
                    </Link>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 lg:grid-cols-4 items-center mb-4 pt-3">
                        <div className="lg:col-span-2">
                            <h1 className="text-3xl font-bold text-gray-800">Giỏ hàng của tôi</h1>
                        </div>
                        <div className="lg:col-span-1 text-end mr-4">
                            <Button variant="outlined"
                                onClick={handleRemoveSelected}
                                disabled={selectedItems.size === 0}
                                startIcon={<DeleteIcon />}
                                sx={{
                                    borderColor: '#C26C85',
                                    color: '#C26C85',
                                    borderRadius: '999px',
                                    '&:hover': { backgroundColor: '#C26C85', color: 'white', }
                                }}>
                                Xóa tất cả
                            </Button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                        {/* DANH SÁCH SẢN PHẨM */}
                        <div className="lg:col-span-3 rounded-lg p-4 shadow-sm">
                            <div className="hidden md:grid grid-cols-12 gap-4 font-semibold text-gray-800 items-center border-b border-gray-300">
                                <div className="col-span-6">
                                    <Checkbox
                                        checked={selectedItems.size === cartItems.length && cartItems.length > 0}
                                        onChange={handleSelectAll}
                                        indeterminate={selectedItems.size > 0 && selectedItems.size < cartItems.length}
                                        sx={{ '&.Mui-checked': { color: "#C26C85" }, '&.MuiCheckbox-indeterminate': { color: "#C26C85" } }}
                                    />
                                </div>
                                <div className="col-span-2 text-center">Đơn giá</div>
                                <div className="col-span-2 text-center">Số lượng</div>
                                <div className="col-span-2 text-center">Thành tiền</div>
                            </div>

                            {cartItems.map(item => (
                                <div key={item.id} className="grid grid-cols-12 items-center gap-4 py-4 border-b border-gray-100 last:border-b-0">
                                    <div className="col-span-12 md:col-span-6 flex items-center gap-4">
                                        <Checkbox
                                            checked={selectedItems.has(item.id)}
                                            onChange={() => handleSelectItem(item.id)}
                                            sx={{ '&.Mui-checked': { color: "#C26C85" } }}
                                        />
                                        <Link href={`/product/${item.slug}`} className="flex-shrink-0">
                                            <div className="w-20 h-20 rounded-md flex-shrink-0">
                                                <Image
                                                    src={item.image}
                                                    alt={item.name}
                                                    width={80}
                                                    height={80}
                                                    className="rounded-md object-cover w-full h-full"
                                                />
                                            </div>
                                        </Link>
                                        <Link href={`/product/${item.slug}`} className="hover:text-[#C26C85] transition-colors duration-200">
                                            <p className="font-medium text-gray-700 line-clamp-2">[{item.artist?.name}] - {item.name}</p>
                                        </Link>
                                    </div>

                                    <div className="col-span-6 md:col-span-2 text-center">
                                        <p className="font-semibold text-gray-800">{item.price.toLocaleString("vi-VN")} VND</p>
                                    </div>

                                    <div className="col-span-6 md:col-span-2 flex flex-col items-center">
                                        <div className="flex items-center border border-gray-400 rounded-full">
                                            <button
                                                className="p-3 text-gray-800 hover:bg-gray-100 rounded-l-full disabled:opacity-50"
                                                onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                                            >
                                                <Minus size={16} />
                                            </button>
                                            <span className="px-4 text-gray-800 font-semibold">{item.quantity}</span>
                                            <button
                                                className="p-3 text-gray-800 hover:bg-gray-100 rounded-r-full disabled:opacity-50 disabled:cursor-not-allowed"
                                                disabled={item.quantity >= item.stock}
                                                onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                                            >
                                                <Plus size={16} />
                                            </button>
                                        </div>
                                        {item.quantity >= item.stock &&
                                            <p className="text-xs text-dark-pink mt-1">Chỉ còn {item.stock} sản phẩm</p>
                                        }

                                    </div>

                                    <div className="col-span-12 md:col-span-2 text-center">
                                        <p className="font-bold text-lg text-gray-800">{(item.price * item.quantity).toLocaleString("vi-VN")} VND</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* THANH TOÁN */}
                        <div className="lg:col-span-1">
                            <div className="bg-white rounded-lg p-4 shadow-sm sticky top-24">
                                <div className="font-semibold text-gray-800 items-center border-b border-gray-300 mb-6">
                                    <p className="text-center mb-2 mt-2">THANH TOÁN</p>
                                </div>

                                <div className="space-y-3 text-gray-700">
                                    <div className="flex justify-between">
                                        <span>Tạm tính</span>
                                        <span className="font-semibold">{subtotal.toLocaleString("vi-VN")} VND</span>
                                    </div>
                                    <div className="flex justify-between pb-3 border-b border-gray-100">
                                        <span>Vận chuyển</span>
                                        <span className="font-medium">{shipping.toLocaleString("vi-VN")} VND</span>
                                    </div>

                                    <div className="flex justify-between font-semibold">
                                        <span>Thành tiền</span>
                                        <div>
                                            <span className="text-lg text-dark-pink">{total.toLocaleString("vi-VN")} VND</span>
                                            <p className="text-xs font-medium text-gray-500 text-right">(Đã bao gồm VAT)</p>
                                        </div>
                                    </div>

                                </div>
                                <motion.div whileHover={{ scale: 1.03 }} transition={{ type: "spring", stiffness: 400 }} className="mt-6">
                                    <Button
                                        fullWidth
                                        variant="contained"
                                        disabled={selectedItems.size === 0}
                                        onClick={handleCheckout}
                                        sx={{
                                            py: 1,
                                            backgroundColor: "#C26C85",
                                            borderRadius: '12px',
                                            "&:hover": { backgroundColor: "#FDA4AF" },
                                            '&:disabled': { backgroundColor: '#e0e0e0' }
                                        }}
                                    >
                                        THANH TOÁN
                                    </Button>
                                </motion.div>
                            </div>
                        </div>
                    </div>
                </>
            )}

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