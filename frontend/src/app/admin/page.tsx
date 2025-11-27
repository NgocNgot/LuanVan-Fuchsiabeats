"use client";
import React, { useEffect, useState } from "react";
import Cookies from "js-cookie";
import {
    Box, Typography, Paper, CircularProgress, Alert, Tab, Tabs, Grid
} from "@mui/material";

import {
    AttachMoney,
    ShoppingCart,
    ConfirmationNumber,
    LocalActivity,
    LibraryMusic,
    Inventory2
} from "@mui/icons-material";
import { BarChart } from '@mui/x-charts/BarChart';
import { format, subDays, isSameDay } from 'date-fns';
import { vi } from 'date-fns/locale';

// Import API
import { getAllOrdersAPI } from "@/api/orders";
import { getAllBookingsAPI } from "@/api/bookings";

// Import Components
import StatCard from "@/app/components/layout/admin/dashboard/StatCard";
import TopProductsWidget from "@/app/components/layout/admin/dashboard/TopProductsWidget";
import TopEventsWidget from "@/app/components/layout/admin/dashboard/TopEventsWidget";

// Types
import { Order } from "@/types/Order";
import { Booking } from "@/types/Booking";

export default function AdminDashboardPage() {
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [timeRange, setTimeRange] = useState(0); // 0: 7 ngày, 1: 30 ngày

    // States cho thống kê
    const [stats, setStats] = useState({
        totalRevenue: 0,
        newOrdersCount: 0,
        totalTicketsSold: 0,
        totalProductsSold: 0
    });

    const [topProducts, setTopProducts] = useState<any[]>([]);
    const [topEvents, setTopEvents] = useState<any[]>([]);

    // States cho biểu đồ
    const [chartLabels, setChartLabels] = useState<string[]>([]);
    const [orderRevenueData, setOrderRevenueData] = useState<number[]>([]);
    const [bookingRevenueData, setBookingRevenueData] = useState<number[]>([]);

    // Lưu trữ dữ liệu gốc để filter
    const [rawOrders, setRawOrders] = useState<Order[]>([]);
    const [rawBookings, setRawBookings] = useState<Booking[]>([]);

    useEffect(() => {
        const loadDashboardData = async () => {
            const token = Cookies.get("token");
            if (!token) {
                setError("Vui lòng đăng nhập.");
                setIsLoading(false);
                return;
            }

            try {
                const [ordersData, bookingsData] = await Promise.all([
                    getAllOrdersAPI(token),
                    getAllBookingsAPI(token),
                ]);

                setRawOrders(ordersData);
                setRawBookings(bookingsData);

                // --- 1. TÍNH TOÁN STATS TỔNG QUAN ---
                let revenue = 0;
                let pendingOrders = 0;
                let prodSold = 0;
                let ticketSold = 0;

                const productMap: Record<string, any> = {};
                const eventMap: Record<string, any> = {};

                // Xử lý Orders
                ordersData.forEach((order: Order) => {
                    if (order.status === 'Pending') pendingOrders++;
                    if (order.status !== 'Cancelled' && order.status !== 'Failed') {
                        revenue += order.totalAmount || 0;
                    }
                    // Thống kê sản phẩm
                    order.items.forEach((item: any) => {
                        const pid = item.product?._id || item.product?.id || item.product;
                        const pName = item.product?.name || "Unknown Product";
                        const pImg = item.product?.images?.[0] || item.product?.image || "";

                        if (order.status !== 'Cancelled' && order.status !== 'Failed') {
                            prodSold += item.quantity;
                            if (!productMap[pid]) productMap[pid] = { name: pName, image: pImg, sold: 0, revenue: 0 };
                            productMap[pid].sold += item.quantity;
                            productMap[pid].revenue += (item.price * item.quantity);
                        }
                    });
                });

                // Xử lý Bookings
                bookingsData.forEach((booking: Booking) => {
                    if (booking.status === 'Succeeded') {
                        revenue += booking.totalAmount || 0;
                        ticketSold += (booking.tickets?.length || 0);

                        const eid = (booking.event as any)?._id || (booking.event as any)?.id;
                        if (eid) {
                            if (!eventMap[eid]) {
                                eventMap[eid] = {
                                    name: (booking.event as any)?.name,
                                    image: (booking.event as any)?.image,
                                    time: (booking.event as any)?.time,
                                    sold: 0,
                                    revenue: 0
                                };
                            }
                            eventMap[eid].sold += (booking.tickets?.length || 0);
                            eventMap[eid].revenue += booking.totalAmount;
                        }
                    }
                });

                setStats({
                    totalRevenue: revenue,
                    newOrdersCount: pendingOrders,
                    totalTicketsSold: ticketSold,
                    totalProductsSold: prodSold
                });

                // Cập nhật Top Widgets (Dùng Object.entries để giữ lại ID làm key -> Fix lỗi key prop)
                const sortedProducts = Object.entries(productMap)
                    .map(([id, val]: [string, any]) => ({ id, ...val }))
                    .sort((a, b) => b.sold - a.sold);

                const sortedEvents = Object.entries(eventMap)
                    .map(([id, val]: [string, any]) => ({
                        id,
                        name: val.name,
                        image: val.image,
                        ticketsSold: val.sold,
                        revenue: val.revenue,
                        time: val.time
                    }))
                    .sort((a, b) => b.ticketsSold - a.ticketsSold);

                setTopProducts(sortedProducts);
                setTopEvents(sortedEvents);

            } catch (err: any) {
                console.error(err);
                setError(err.message || "Lỗi khi tải dữ liệu.");
            } finally {
                setIsLoading(false);
            }
        };

        loadDashboardData();
    }, []);

    // --- 2. LOGIC TÍNH TOÁN BIỂU ĐỒ KHI TAB THAY ĐỔI ---
    useEffect(() => {
        if (rawOrders.length === 0 && rawBookings.length === 0) return;

        const days = timeRange === 0 ? 7 : 30;
        const today = new Date();
        const labels: string[] = [];
        const oData: number[] = [];
        const bData: number[] = [];

        // Tạo mảng ngày ngược từ hôm nay về quá khứ
        for (let i = days - 1; i >= 0; i--) {
            const date = subDays(today, i);
            labels.push(format(date, 'dd/MM'));

            // Tính doanh thu Order ngày đó
            const dailyOrderRev = rawOrders.reduce((acc, order) => {
                const oDate = new Date(order.createdAt);
                if (isSameDay(oDate, date) && order.status !== 'Cancelled' && order.status !== 'Failed') {
                    return acc + (order.totalAmount || 0);
                }
                return acc;
            }, 0);
            oData.push(dailyOrderRev);

            // Tính doanh thu Booking ngày đó
            const dailyBookingRev = rawBookings.reduce((acc, booking) => {
                const bDate = new Date(booking.createdAt);
                if (isSameDay(bDate, date) && booking.status === 'Succeeded') {
                    return acc + (booking.totalAmount || 0);
                }
                return acc;
            }, 0);
            bData.push(dailyBookingRev);
        }

        setChartLabels(labels);
        setOrderRevenueData(oData);
        setBookingRevenueData(bData);

    }, [timeRange, rawOrders, rawBookings]);

    if (isLoading) return <Box sx={{ p: 4, textAlign: 'center' }}><CircularProgress /></Box>;
    if (error) return <Alert severity="error" sx={{ m: 3 }}>{error}</Alert>;

    return (
        <Box>
            <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard
                        title="TỔNG DOANH THU"
                        value={`${stats.totalRevenue.toLocaleString('vi-VN')} đ`}
                        icon={<AttachMoney />}
                        color="#c26c85"
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard
                        title="ĐƠN HÀNG MỚI"
                        value={stats.newOrdersCount}
                        icon={<ShoppingCart />}
                        color="#F59E0B"
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard
                        title="SẢN PHẨM ĐÃ BÁN"
                        value={stats.totalProductsSold}
                        icon={<LibraryMusic />}
                        color="#fb948f"
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard
                        title="VÉ SỰ KIỆN ĐÃ BÁN"
                        value={stats.totalTicketsSold}
                        icon={<LocalActivity />}
                        color="#fdba75"
                    />
                </Grid>
            </Grid>

            <Paper elevation={0} sx={{ p: 3, py: 2, borderRadius: 3, boxShadow: '0px 4px 20px rgba(0,0,0,0.05)', mb: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h6" fontWeight="bold">BIỂU ĐỒ DOANH THU</Typography>
                    <Tabs
                        value={timeRange}
                        onChange={(e, val) => setTimeRange(val)}
                        textColor="primary"
                        indicatorColor="primary"
                    >
                        <Tab label="Tuần qua" />
                        <Tab label="Tháng qua" />
                    </Tabs>
                </Box>

                <Box sx={{ width: '100%', height: 400 }}>
                    <BarChart
                        series={[
                            { data: orderRevenueData, label: 'Doanh thu đơn hàng', id: 'orderRev', color: '#c26c85' },
                            { data: bookingRevenueData, label: 'Doanh thu vé sự kiện', id: 'bookingRev', color: '#fdba75' },
                        ]}
                        xAxis={[{
                            data: chartLabels,
                            scaleType: 'band',
                            tickMinStep: 1
                        }]}
                        yAxis={[{
                            label: 'VND',
                            valueFormatter: (value) => value.toLocaleString('vi-VN')
                        }]}
                        height={350}
                        slotProps={{
                            legend: {
                                direction: 'row',
                                position: { vertical: 'top', horizontal: 'middle' },
                                padding: 0,
                            },
                        }}
                    />
                </Box>
            </Paper>

            {/* Khối Top List */}
            <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                    <TopProductsWidget products={topProducts} />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                    <TopEventsWidget events={topEvents} />
                </Grid>
            </Grid>
        </Box>
    );
}