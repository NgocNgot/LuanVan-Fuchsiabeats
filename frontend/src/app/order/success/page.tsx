"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Cookies from "js-cookie";
import { Order, OrderProduct } from "@/types/Order";
import { Address } from "@/types/Address";
import { getOrderByIdAPI } from "@/api/orders";
import { Button, CircularProgress, Alert, Box, Typography, Paper, Divider, Chip } from "@mui/material";
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

function OrderSuccessContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const orderId = searchParams.get("order_id");

    useEffect(() => {
        if (!orderId) {
            setError("Không tìm thấy mã đơn hàng.");
            setLoading(false);
            return;
        }

        const token = Cookies.get("token");
        if (!token) {
            setError("Vui lòng đăng nhập để xem đơn hàng.");
            setLoading(false);
            return;
        }

        getOrderByIdAPI(orderId)
            .then(data => {
                setOrder(data);
            })
            .catch(err => {
                console.error(err);
                setError("Không thể tải thông tin đơn hàng.");
            })
            .finally(() => {
                setLoading(false);
            });
    }, [orderId]);

    if (loading) {
        return <div className="flex justify-center items-center h-96"><CircularProgress sx={{ color: "#C26C85" }} /></div>;
    }

    if (error) {
        return <Alert severity="error">{error}</Alert>;
    }

    if (!order) {
        return <Alert severity="warning">Không tìm thấy đơn hàng.</Alert>;
    }

    const getAddressString = (addr: Address | string) => {
        if (typeof addr === "string") return "Lỗi địa chỉ";
        return `${addr.street}, ${addr.ward}, ${addr.city}`;
    }
    const getFullNameString = (addr: Address | string) => {
        if (typeof addr === "string") return "";
        return addr.fullName;
    }
    const getPhoneString = (addr: Address | string) => {
        if (typeof addr === "string") return "";
        return addr.phone;
    }

    return (
        <Paper elevation={0} sx={{ p: { xs: 2, md: 4 }, border: 1, borderColor: 'grey.200', borderRadius: 3 }}>
            <Box className="text-center">
                <CheckCircleIcon sx={{ fontSize: 60, color: "success.main" }} />
                <Typography variant="h4" component="h1" className="font-semibold mt-4 mb-2">Đặt hàng thành công!</Typography>
                <Typography variant="body1" color="textSecondary" className="mb-4">
                    Cảm ơn bạn đã mua hàng. Đơn hàng của bạn đang được xử lý.
                </Typography>
                <Typography variant="subtitle1" className="font-medium">
                    Mã đơn hàng: <span className="text-dark-pink">{order._id}</span>
                </Typography>
            </Box>
            <Divider sx={{ my: 4 }} />

            {/* Tóm tắt đơn hàng */}
            <Box>
                <p className="text-xl font-semibold pb-3">Tóm tắt đơn hàng</p>
                <div className="space-y-4 max-h-64 overflow-y-auto pr-2">
                    {order.items.map(item => {
                        const product = item.product as OrderProduct;
                        const imageUrl = product.images?.[0] || "/placeholder.jpg";

                        return (
                            <div key={item._id} className="flex items-center gap-4">
                                <Image src={imageUrl} alt={product.name} width={64} height={64} className="rounded-md object-cover border" />
                                <div className="flex-grow">
                                    <p className="font-medium line-clamp-1">{product.name}</p>
                                    <p className="text-sm text-gray-500">Số lượng: {item.quantity}</p>
                                </div>
                                <p className="font-semibold">{(item.price * item.quantity).toLocaleString("vi-VN")} VND</p>
                            </div>
                        )
                    })}
                </div>
            </Box>

            <Divider sx={{ my: 4 }} />

            {/* Chi tiết */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Box>
                    <p className="text-xl font-semibold pb-3">Địa chỉ nhận hàng</p>
                    <Typography variant="body1" className="font-medium">{getFullNameString(order.shippingAddress)}</Typography>
                    <Typography variant="body2" color="textSecondary">Số điện thoại: {getPhoneString(order.shippingAddress)}</Typography>
                    <Typography variant="body2" color="textSecondary">Địa chỉ: {getAddressString(order.shippingAddress)}</Typography>
                </Box>
                <Box>
                    <p className="text-xl font-semibold pb-3">Thanh toán</p>
                    <div className="flex justify-between"><span>Tạm tính</span>{order.subtotal.toLocaleString("vi-VN")} VND</div>
                    <div className="flex justify-between"><span>Phí vận chuyển</span>{order.shippingFee.toLocaleString("vi-VN")} VND</div>
                    {(order.discountAmount ?? 0) > 0 && (
                        <div className="flex justify-between items-center">
                            <Typography component="span">
                                Mã giảm giá
                                {order.voucher?.voucherCode && (
                                    <Chip
                                        label={order.voucher.voucherCode}
                                        size="small"
                                        variant="outlined"
                                        sx={{
                                            fontWeight: "medium", ml: 1, color: "#C26C85",
                                            borderColor: "#C26C85",
                                            '& .MuiChip-label': { color: "#C26C85" },
                                        }}

                                    />
                                )}
                            </Typography>
                            <Typography className="text-dark-pink">
                                -{(order.discountAmount ?? 0).toLocaleString("vi-VN")} VND
                            </Typography>
                        </div>
                    )}
                    <div className="flex justify-between font-semibold mt-2 pt-2 border-t"><span>Thành tiền</span><span className="text-dark-pink">{order.totalAmount.toLocaleString("vi-VN")} VND</span></div>
                </Box>
            </div>

            <div className="text-end flex mt-8 justify-end gap-4">
                <Button variant="outlined" sx={{ color: '#C26C85', borderColor: '#C26C85', '&:hover': { borderColor: '#C26C85', backgroundColor: '#FFF0F5' } }} onClick={() => router.push('/')}>
                    Tiếp tục mua sắm
                </Button>
                <Button variant="contained" sx={{ backgroundColor: "#C26C85", borderRadius: '8px', "&:hover": { backgroundColor: "#FDA4AF" } }} onClick={() => router.push('/user/me?tab=orders')}>
                    Xem lịch sử đơn hàng
                </Button>
            </div>
        </Paper>
    );
}

export default function OrderSuccessPage() {
    return (
        <div className="container mx-auto px-10 text-gray-800 my-4">
            <Suspense fallback={<div className="flex justify-center items-center h-96"><CircularProgress sx={{ color: "#C26C85" }} /></div>}>
                <OrderSuccessContent />
            </Suspense>
        </div>
    );
}