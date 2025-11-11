"use client";

import {
    useEffect, useState, useRef, forwardRef, useImperativeHandle
} from "react";
import { useReactToPrint } from "react-to-print";
import { getOrderByIdAPI } from "@/api/orders";
import { Order } from "@/types/Order";
import {
    CircularProgress,
    Card,
    CardContent,
    Typography,
    Divider,
    Box,
    Grid,
    Chip,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
} from "@mui/material";
import {
    Timeline,
    TimelineItem,
    TimelineSeparator,
    TimelineConnector,
    TimelineContent,
    TimelineDot,
} from "@mui/lab";
import Image from "next/image";
import { CheckCircle, AccessTime, Print } from "@mui/icons-material";

const getStatusDetails = (status: string) => {
    switch (status) {
        case "Delivered":
            return {
                label: "Đã giao hàng",
                description: "Giao hàng thành công!",
                color: "#15803D",
                icon: <CheckCircle fontSize="small" />,
            };
        case "Processing":
            return {
                label: "Đang xử lý",
                description: "Đơn hàng đã được xác nhận! Đang chuẩn bị đơn hàng.",
                color: "#C26C85",
                icon: null,
            };
        case "Shipped":
            return {
                label: "Đang giao hàng",
                description: "Đơn hàng đang được vận chuyển! Chuẩn bị nhận hàng.",
                color: "#06B6D4",
                icon: null,
            };
        case "Pending":
        default:
            return {
                label: "Chờ xác nhận",
                description: "Đặt thành công! Vui lòng chờ xác nhận từ cửa hàng.",
                color: "#FBBF24",
                icon: null,
            };
        case "Cancelled":
            return {
                label: "Đã hủy",
                description: "Đơn hàng đã bị hủy.",
                color: "#E11D48",
                icon: null,
            };
    }
};
export interface OrderDetailModalHandle {
    triggerPrint: () => void;
}

interface OrderWithDetails extends Order {
    user?: {
        fullName: string;
        email: string;
    };
    discountAmount?: number;
    couponCode?: string;
    createdAt: string;
}

const OrderDetailModal = forwardRef<
    OrderDetailModalHandle,
    { orderId: string }>
    (
        function OrderDetailModal({ orderId }, ref) {
            const [order, setOrder] = useState<OrderWithDetails | null>(null);
            const [loading, setLoading] = useState(true);
            const [pendingPrint, setPendingPrint] = useState(false);
            const printRef = useRef<HTMLDivElement | null>(null);

            const handlePrint = useReactToPrint({
                contentRef: printRef,
                documentTitle: `DonHang-${order?._id || "Order"}`,
            });

            useImperativeHandle(ref, () => ({
                triggerPrint: () => {
                    if (loading) {
                        setPendingPrint(true);
                    } else if (handlePrint) {
                        handlePrint();
                    }
                },
            }));
            // Wating to print order
            useEffect(() => {
                if (pendingPrint && !loading && handlePrint) {
                    handlePrint();
                    setPendingPrint(false);
                }
            }, [pendingPrint, loading, handlePrint]);

            useEffect(() => {
                const fetchOrder = async () => {
                    if (!orderId) return;
                    setLoading(true);
                    setPendingPrint(false);
                    try {
                        const data = await getOrderByIdAPI(orderId);
                        setOrder(data);
                    } catch (err) {
                        console.error("Lỗi tải đơn hàng:", err);
                    } finally {
                        setLoading(false);
                    }
                };
                fetchOrder();
            }, [orderId]);

            if (loading)
                return (
                    <div className="flex justify-center items-center h-60">
                        <CircularProgress />
                    </div>
                );

            if (!order)
                return (
                    <Typography color="error" align="center" className="mt-20">
                        Không tìm thấy đơn hàng.
                    </Typography>
                );
            const sortedHistory =
                order.statusHistory
                    ?.map((s) => ({
                        ...s,
                        details: getStatusDetails(s.status),
                        date: new Date(s.timestamp).toLocaleString("vi-VN", {
                            hour: "2-digit",
                            minute: "2-digit",
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                        }),
                    }))
                    .sort(
                        (a, b) =>
                            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
                    ) ?? [];
            const currentStatusDetails = getStatusDetails(order.status);

            return (
                <Box ref={printRef} className="p-2">
                    <p className="font-bold text-2xl text-center my-3">Chi tiết đơn hàng</p>

                    <Grid container spacing={2}>
                        {/* CỘT TRÁI */}
                        <Grid size={{ xs: 12, md: 8 }}>
                            <Grid size={12} className="text-gray-800 flex justify-between items-center p-3 border border-gray-200 rounded-md mb-4">
                                <Box>
                                    <div className="font-semibold flex gap-2">
                                        <p>Mã đơn hàng: </p> <p className="text-dark-pink">{order._id}</p>
                                    </div>
                                    <div className="flex gap-1 text-sm text-gray-500 text-center items-center">
                                        <AccessTime sx={{ fontSize: 16 }} /> {new Date(order.createdAt).toLocaleString("vi-VN", {
                                            day: "2-digit",
                                            month: "2-digit",
                                            year: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                        })}
                                    </div>

                                </Box>
                                <Chip
                                    label={currentStatusDetails.label.toUpperCase()}
                                    sx={{
                                        fontWeight: "bold",
                                        padding: "2px 8px",
                                        fontSize: 12,
                                        color: "white",
                                        backgroundColor: currentStatusDetails.color,
                                    }}
                                />

                            </Grid>
                            {/* Địa chỉ nhận hàng */}
                            <Grid container spacing={2} sx={{ mb: 2 }}>
                                <Grid size={{ xs: 12, md: 6 }} className="border border-gray-200 rounded-md">
                                    <CardContent>
                                        <Typography
                                            variant="overline"
                                            sx={{
                                                display: "block",
                                                borderBottom: 1,
                                                borderColor: "grey.200",
                                                mb: 1,
                                            }}
                                        >
                                            ĐỊA CHỈ NHẬN HÀNG
                                        </Typography>
                                        <Typography fontWeight="bold" variant="body2">
                                            {order.shippingAddress?.fullName}
                                        </Typography>
                                        <Typography variant="body2">
                                            {order.shippingAddress?.phone}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {order.shippingAddress?.street},{" "}
                                            {order.shippingAddress?.ward},{" "}
                                            {order.shippingAddress?.city}
                                        </Typography>
                                    </CardContent>

                                </Grid>
                                <Grid size={{ xs: 12, md: 6 }} className="border border-gray-200 rounded-md">
                                    <CardContent className="space-y-1">
                                        <div className="flex justify-between">
                                            <Typography variant="body2" fontWeight="bold" >Tạm tính</Typography>
                                            <Typography>
                                                {order.subtotal.toLocaleString("vi-VN")} VND
                                            </Typography>
                                        </div>
                                        <div className="flex justify-between">
                                            <Typography variant="body2" fontWeight="bold">Phí vận chuyển</Typography>
                                            <Typography>
                                                {order.shippingFee.toLocaleString("vi-VN")} VND
                                            </Typography>
                                        </div>
                                        {(order.discountAmount ?? 0) > 0 && (
                                            <div className="flex justify-between items-center">
                                                <Typography variant="body2" fontWeight="bold" component="span">
                                                    Mã giảm giá
                                                    {order.voucher?.voucherCode && (
                                                        <Chip
                                                            label={order.voucher.voucherCode}
                                                            size="small"
                                                            variant="outlined"
                                                            sx={{
                                                                fontWeight: "medium", fontSize: 9, ml: 0.5, padding: 0, color: "#C26C85",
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
                                        <Divider className="my-2" />
                                        <div className="flex justify-between items-center mt-2">
                                            <Typography fontWeight="bold">
                                                Thành tiền
                                            </Typography>
                                            <Typography variant="h6" fontWeight="bold" color="#C26C85">
                                                {order.totalAmount.toLocaleString("vi-VN")} VND
                                            </Typography>
                                        </div>
                                        <Typography
                                            variant="caption"
                                            color="text.secondary"
                                            align="right"
                                            component="div"
                                        >
                                            (Đã bao gồm VAT)
                                        </Typography>
                                    </CardContent>
                                </Grid>
                            </Grid>

                            {/* Bảng danh sách sản phẩm */}
                            <Card sx={{
                                boxShadow: "none",
                                border: "1px solid",
                                borderColor: "grey.200",
                                borderRadius: 2,
                            }}>
                                <TableContainer>
                                    <Table>
                                        <TableHead sx={{ bgcolor: "grey.100" }}>
                                            <TableRow>
                                                <TableCell colSpan={2} sx={{ fontWeight: "bold" }}>
                                                    Tên sản phẩm
                                                </TableCell>
                                                <TableCell align="center" sx={{ fontWeight: "bold" }}>
                                                    Số lượng
                                                </TableCell>
                                                <TableCell align="center" sx={{ fontWeight: "bold" }}>
                                                    Đơn giá
                                                </TableCell>
                                                <TableCell align="center" sx={{ fontWeight: "bold" }}>
                                                    Tổng tiền
                                                </TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {order.items.map((item) => (
                                                <TableRow key={item._id}>
                                                    <TableCell sx={{ width: 80, p: 1 }}>
                                                        <Box
                                                            className="rounded-md overflow-hidden bg-gray-100 flex items-center justify-center"
                                                            sx={{
                                                                width: 60,
                                                                height: 60,
                                                                position: "relative",
                                                                flexShrink: 0,
                                                            }}
                                                        >
                                                            {typeof item.product !== "string" &&
                                                                item.product.images?.[0] ? (
                                                                <Image
                                                                    src={
                                                                        item.product.images[0]

                                                                    }
                                                                    alt={item.product.name}
                                                                    fill
                                                                    sizes="60px"
                                                                    className="object-cover"
                                                                />
                                                            ) : (
                                                                <Typography
                                                                    variant="caption"
                                                                    color="text.secondary"
                                                                >
                                                                    No Image
                                                                </Typography>
                                                            )}
                                                        </Box>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Typography variant="body2" fontWeight="medium">
                                                            {typeof item.product !== "string"
                                                                ? item.product.name
                                                                : ""}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell align="center">{item.quantity}</TableCell>
                                                    <TableCell align="center">
                                                        {item.price.toLocaleString("vi-VN")}
                                                    </TableCell>
                                                    <TableCell align="center" sx={{ fontWeight: "medium" }}>
                                                        {(item.price * item.quantity).toLocaleString("vi-VN")}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </Card>
                        </Grid>

                        {/* CỘT PHẢI */}
                        <Grid size={{ xs: 12, md: 4 }}>
                            <Card sx={{
                                mb: 2, boxShadow: "none",
                                border: "1px solid",
                                borderColor: "grey.200",
                                borderRadius: 2,
                            }}>
                                <CardContent>
                                    <Typography
                                        variant="overline"
                                        fontWeight="bold"
                                        sx={{
                                            display: "block",
                                            textAlign: "center",
                                            p: 1,
                                            borderBottom: 1,
                                            borderColor: "grey.200",
                                            mb: 1,
                                        }}
                                    >
                                        LỊCH SỬ TRẠNG THÁI ĐƠN HÀNG
                                    </Typography>

                                    <Timeline sx={{ p: 0, m: 0, mt: 3 }}>
                                        {sortedHistory.map((item, index) => (
                                            <TimelineItem
                                                key={item.timestamp + item.status}
                                                sx={{ "&::before": { content: "none" } }}
                                            >
                                                <TimelineSeparator>
                                                    <TimelineDot
                                                        variant={index === 0 ? "filled" : "outlined"}
                                                        sx={{
                                                            display: "flex",
                                                            alignItems: "center",
                                                            justifyContent: "center",
                                                            width: 10,
                                                            height: 10,
                                                            "& svg": {
                                                                fontSize: 12,
                                                            },
                                                            color: "white",
                                                            backgroundColor: item.details.color,
                                                        }}
                                                    >
                                                        {item.details.icon}
                                                    </TimelineDot>

                                                    {index < sortedHistory.length - 1 && (
                                                        <TimelineConnector />
                                                    )}
                                                </TimelineSeparator>
                                                <TimelineContent sx={{
                                                    pt: 0,
                                                    pl: 2,
                                                    pb: index === sortedHistory.length - 1 ? 0 : 2,
                                                }}>
                                                    <Typography variant="body2" color="text.secondary">
                                                        {item.date.replace(", ", " ")}
                                                    </Typography>
                                                    <Typography
                                                        fontWeight="bold"
                                                        color={index === 0 ? "text.primary" : "text.secondary"}
                                                    >
                                                        {item.details.label}
                                                    </Typography>
                                                    <Typography variant="body2" color="text.secondary">
                                                        {item.details.description}
                                                    </Typography>
                                                </TimelineContent>
                                            </TimelineItem>
                                        ))}
                                    </Timeline>
                                </CardContent>
                            </Card>

                            <Button
                                onClick={handlePrint}
                                variant="contained"
                                fullWidth
                                size="large"
                                startIcon={<Print />}
                                color="primary"
                                sx={{
                                    '@media print': {
                                        display: 'none',
                                    },
                                }}
                            >
                                In đơn hàng (In/PDF)
                            </Button>
                        </Grid>
                    </Grid>
                </Box >
            );
        }
    );
export default OrderDetailModal;
