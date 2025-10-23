"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { getOrdersByCustomerAPI } from "@/api/orders";
import { getProductById } from "@/api/products";
import { Order } from "@/types/Order";
import { CircularProgress, Typography } from "@mui/material";
import { AccessTime } from "@mui/icons-material";
import Cookies from "js-cookie";
import { getCustomerIdFromToken } from "@/api/customers";
import OrderDetailPage from "./order/OrderDetailPage";

const STATUS_TABS = [
    { label: "Tất cả", value: "ALL" },
    { label: "Chờ xác nhận", value: "Pending" },
    { label: "Đang xử lý", value: "Processing" },
    { label: "Đang giao hàng", value: "Shipped" },
    { label: "Đã giao hàng", value: "Delivered" },
    { label: "Đã hủy", value: "Cancelled" },
];

const getStatusClass = (status: string) => {
    switch (status) {
        case "Pending":
            return "bg-amber-400 font-semibold";
        case "Processing":
            return "bg-dark-pink font-semibold";
        case "Shipped":
            return "bg-cyan-500 font-semibold";
        case "Delivered":
            return "bg-green-700 font-semibold";
        case "Cancelled":
            return "bg-rose-600 font-semibold";
        default:
            return "text-white font-semibold";
    }
};

export default function OrdersHistory() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const id = searchParams.get("id");

    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState(STATUS_TABS[0].value);

    // Lấy danh sách đơn hàng
    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const token = Cookies.get("token");
                if (!token) return;
                const customerId = await getCustomerIdFromToken(token);
                const data = await getOrdersByCustomerAPI(customerId);
                setOrders(data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
            } catch (err) {
                console.error(err);
                setError("Không thể tải danh sách đơn hàng.");
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, []);

    if (id) {
        return <OrderDetailPage orderId={id} />;
    }

    // Lọc đơn hàng dựa trên tab
    const filteredOrders =
        activeTab === "ALL"
            ? orders
            : orders.filter((order) => order.status === activeTab);

    if (loading)
        return (
            <div className="flex justify-center items-center h-60">
                <CircularProgress />
            </div>
        );
    if (error)
        return (
            <Typography color="error" className="text-center p-10">
                {error}
            </Typography>
        );

    return (
        <div>
            {/* Tabs */}
            <div className="bg-white rounded-t-lg shadow-sm">
                <nav className="flex space-x-6 px-6 overflow-x-auto">
                    {STATUS_TABS.map((tab) => (
                        <button
                            key={tab.value}
                            onClick={() => setActiveTab(tab.value)}
                            className={`pt-8 pb-2 px-4 text-sm sm:text-base font-medium border-b-2 whitespace-nowrap
                                ${activeTab === tab.value
                                    ? "border-dark-pink text-dark-pink"
                                    : "border-transparent text-gray-800 hover:border-rose-300/50"
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Danh sách đơn hàng */}
            <div className="mt-2 space-y-2">
                {filteredOrders.length === 0 ? (
                    <Typography className="text-center text-gray-600 p-10 bg-white rounded-lg shadow-sm">
                        Bạn không có đơn hàng nào trong mục này.
                    </Typography>
                ) : (
                    filteredOrders.map((order, index) => (
                        <div
                            key={order._id}
                            onClick={() => router.push(`/user/me?tab=orders&id=${order._id}`)}
                            className={`bg-white rounded-lg border border-gray-300 cursor-pointer 
                                       transition-all duration-300 hover:shadow-lg
                                ${index === 0 ? "" : "border-t"}
                                ${index === filteredOrders.length - 1 ? "rounded-b-lg" : ""}
                            `}
                        >

                            <div className="flex flex-wrap justify-between items-center p-6 py-3 border-b border-gray-400">
                                <div className="flex items-center gap-4 text-sm text-gray-600">
                                    <div className="flex items-center">
                                        <AccessTime sx={{ fontSize: 20 }} className="mr-1" />
                                        <span>
                                            {new Date(order.createdAt).toLocaleDateString("vi-VN")}
                                        </span>
                                    </div>

                                    <span className="font-bold text-gray-800 ml-2">
                                        Mã đơn hàng: {order._id}
                                    </span>
                                </div>
                                <span
                                    className={`text-xs uppercase rounded-full px-3 py-1 text-white ${getStatusClass(
                                        order.status
                                    )}`}
                                >
                                    {STATUS_TABS.find((t) => t.value === order.status)?.label ??
                                        order.status}
                                </span>
                            </div>
                            <div className="p-4 px-6 space-y-4">
                                {order.items.map((item) => (
                                    <OrderItemRow key={item._id} item={item} />
                                ))}
                            </div>

                            <div className="flex justify-end items-center font-bold p-4 border-t border-gray-400">
                                <span className="text-gray-800 mr-2">Thành tiền:</span>
                                <span className="text-dark-pink text-lg">
                                    {order.totalAmount.toLocaleString("vi-VN")} VND
                                </span>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div >
    );
}

// Component con hiển thị từng sản phẩm
function OrderItemRow({ item }: { item: any }) {
    const [product, setProduct] = useState<any>(null);

    useEffect(() => {
        const fetchProduct = async () => {
            if (typeof item.product === "string") {
                try {
                    const data = await getProductById(item.product);
                    setProduct(data);
                } catch (err) {
                    console.error("Không thể tải sản phẩm:", err);
                }
            } else {
                setProduct(item.product);
            }
        };
        fetchProduct();
    }, [item.product]);

    return (
        <div className="flex gap-4 items-start">
            {/* Hình ảnh */}
            <div className="w-16 h-16 flex-shrink-0">
                {product?.images?.[0] && (
                    <Image
                        src={
                            typeof product.images[0] === "string"
                                ? product.images[0]
                                : product.images[0].url
                        }
                        alt={product.name || "Hình ảnh sản phẩm"}
                        width={60}
                        height={60}
                        className="rounded object-cover w-full h-full"
                    />
                )}
            </div>

            {/* Tên & Phân loại */}
            <div className="flex-grow">
                <p className="font-semibold text-gray-800 line-clamp-2">
                    {product?.name || "Sản phẩm không còn tồn tại"}
                </p>
                <div className="flex gap-4 mt-1 text-sm text-gray-600">
                    <span className="">
                        {item.price.toLocaleString("vi-VN")} VND
                    </span>
                    <p>
                        (x{item.quantity})
                    </p>
                </div>
                <p className="text-sm text-gray-500 sm:hidden">(x{item.quantity})</p>
            </div>
            <div className="text-right flex-shrink-0">
                <p className="text-dark-pink font-semibold">
                    {(item.price * item.quantity).toLocaleString("vi-VN")} VND
                </p>
            </div>
        </div>
    );
}