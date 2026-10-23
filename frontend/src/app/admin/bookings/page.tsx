"use client";

import React, { useState, useEffect, useMemo, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Cookies from "js-cookie";
import axios from "axios";
import {
    Box, Typography, CircularProgress, Alert, IconButton, Tooltip,
    Dialog, DialogTitle, DialogContent, DialogActions, Button,
    Select, MenuItem, TextField, Grid, FormControl, InputLabel, Card
} from "@mui/material";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { Visibility, PrintOutlined } from "@mui/icons-material";
import { format } from "date-fns";
import { Booking } from "@/types/Booking";
import { getAllBookingsAPI } from "@/api/bookings";
import BookingDetailModal, { BookingDetailModalHandle } from "./BookingDetailModal";

function BookingManagementContent() {
    const searchParams = useSearchParams();
    const token = Cookies.get("token");

    const [bookings, setBookings] = useState<Booking[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Filter states
    const [searchText, setSearchText] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [startDate, setStartDate] = useState<string>("");
    const [endDate, setEndDate] = useState<string>("");

    // Modal states
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [viewingBookingId, setViewingBookingId] = useState<string | null>(null);
    const [isPrinting, setIsPrinting] = useState(false);
    const modalPrintRef = useRef<BookingDetailModalHandle | null>(null);

    useEffect(() => {
        const search = searchParams.get("search");
        if (search) setSearchText(search);
    }, [searchParams]);

    const loadData = async () => {
        if (!token) {
            setError("Chưa đăng nhập");
            setIsLoading(false);
            return;
        }
        try {
            setIsLoading(true);
            const [bookingsData] = await Promise.all([
                getAllBookingsAPI(token),

            ]);
            setBookings(bookingsData.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
        } catch (err: any) {
            console.error("Lỗi tải danh sách booking:", err);
            setError(err.response?.data?.message || "Không thể tải danh sách booking.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [token]);

    // Handlers
    const handleViewClick = (id: string) => {
        setViewingBookingId(id);
        setIsDetailModalOpen(true);
    };

    const handlePrintClick = (id: string) => {
        setViewingBookingId(id);
        setIsDetailModalOpen(true);
        setTimeout(() => {
            if (modalPrintRef.current) {
                modalPrintRef.current.triggerPrint();
            }
        }, 400);
    };
    const handleCloseDetailModal = () => {
        setIsDetailModalOpen(false);
        setViewingBookingId(null);
    };
    // Khi Modal mở xong và trạng thái là đang cần in -> Trigger in
    // useEffect(() => {
    //     if (isPrinting && isDetailModalOpen && modalPrintRef.current) {
    //         setTimeout(() => {
    //             modalPrintRef.current?.triggerPrint();
    //             setIsPrinting(false);
    //         }, 500);
    //     }
    // }, [isPrinting, isDetailModalOpen]);

    const filteredBookings = useMemo(() => {
        return bookings.filter(b => {

            if (statusFilter !== "all" && b.status !== statusFilter) return false;
            if (startDate || endDate) {
                const bookingDate = new Date(b.createdAt);

                if (startDate) {
                    const start = new Date(startDate);
                    start.setHours(0, 0, 0, 0);
                    if (bookingDate < start) return false;
                }

                if (endDate) {
                    const end = new Date(endDate);
                    end.setHours(23, 59, 59, 999);
                    if (bookingDate > end) return false;
                }
            }

            // Search Text
            if (searchText) {
                const lowerSearch = searchText.toLowerCase();
                const idMatch = b._id.toLowerCase().includes(lowerSearch);
                const customerName = (b.customer as any)?.user?.name?.toLowerCase() || "";
                const eventName = (b.event as any)?.name?.toLowerCase() || "";

                if (!idMatch && !customerName.includes(lowerSearch) && !eventName.includes(lowerSearch)) {
                    return false;
                }
            }
            return true;
        });
    }, [bookings, statusFilter, startDate, endDate, searchText]);

    const columns: GridColDef[] = [
        { field: "_id", headerName: "Mã đơn đặt vé", width: 220, renderCell: (p) => <Typography variant="body2" sx={{ fontFamily: "monospace", marginLeft: "8px" }}>{p.value}</Typography> },
        {
            field: "customer", headerName: "Khách hàng", width: 180, sortable: false,
            renderCell: (p) => <Typography>{(p.value as any)?.user?.name || "N/A"}</Typography>
        },
        {
            field: "event", headerName: "Sự kiện", flex: 1, minWidth: 160, sortable: false,
            renderCell: (p) => <Typography >{(p.value as any)?.name || "N/A"}</Typography>
        },
        {
            field: "totalAmount", headerName: "Tổng tiền", width: 140, headerAlign: 'center',
            align: 'center',
            renderCell: (p) => <Typography variant="body2" fontWeight="bold">{p.value?.toLocaleString('vi-VN')} đ</Typography>
        },
        {
            field: "createdAt", headerName: "Ngày đặt", width: 110, align: 'center', headerAlign: 'center',
            renderCell: (p) => <Typography variant="body2">{format(new Date(p.value), "dd/MM/yyyy")}</Typography>
        },

        {
            field: "actions", headerName: "Hành động", width: 120, align: 'center', headerAlign: 'center', sortable: false,
            renderCell: (p) => (
                <Box>
                    <Tooltip title="Xem chi tiết">
                        <IconButton size="small" onClick={() => handleViewClick(p.row._id)}><Visibility fontSize="small" /></IconButton>
                    </Tooltip>
                    <Tooltip title="In đơn đặt vé">
                        <IconButton size="small" color="info" onClick={() => handlePrintClick(p.row._id)}><PrintOutlined fontSize="small" /></IconButton>
                    </Tooltip>
                </Box>
            )
        }
    ];

    if (isLoading) return <Box display="flex" justifyContent="center" height="80vh" alignItems="center"><CircularProgress /></Box>;
    if (error) return <Alert severity="error" sx={{ m: 4 }}>{error}</Alert>;

    return (
        <Box>
            <Typography variant="h5" fontWeight="bold" mb={3} sx={{ textTransform: 'uppercase' }}>Quản lý Đơn Đặt Vé</Typography>
            <Grid container spacing={2} alignItems="center" mb={2}>
                <Grid size={{ xs: 12, md: 5 }}>
                    <TextField
                        label="Tìm kiếm (Mã, Tên khách, Sự kiện)..."
                        variant="outlined" size="small" fullWidth
                        value={searchText} onChange={(e) => setSearchText(e.target.value)}

                    />
                </Grid>
                <Grid size={{ xs: 6, md: 2 }}>
                    <FormControl fullWidth size="small">
                        <InputLabel>Trạng thái</InputLabel>
                        <Select value={statusFilter} label="Trạng thái" onChange={(e) => setStatusFilter(e.target.value)}>
                            <MenuItem value="all">Tất cả</MenuItem>
                            <MenuItem value="Succeeded">Thành công</MenuItem>
                            <MenuItem value="Failed">Thất bại</MenuItem>
                        </Select>
                    </FormControl>
                </Grid>
                <Grid size={{ xs: 6, md: 2 }}>
                    <TextField
                        type="date" size="small" fullWidth label="Từ ngày"
                        InputLabelProps={{ shrink: true }}
                        value={startDate} onChange={(e) => setStartDate(e.target.value)}
                    />
                </Grid>
                <Grid size={{ xs: 6, md: 2 }}>
                    <TextField
                        type="date" size="small" fullWidth label="Đến ngày"
                        InputLabelProps={{ shrink: true }}
                        value={endDate} onChange={(e) => setEndDate(e.target.value)}
                    />
                </Grid>
                <Grid size={{ xs: 12, md: 1 }}>
                    <Button variant="outlined" fullWidth
                        onClick={() => {
                            setSearchText("");
                            setStatusFilter("all");
                            setStartDate("");
                            setEndDate("");
                        }}
                        sx={{ height: '40px' }}
                    >
                        Reset
                    </Button>
                </Grid>
            </Grid>


            <Box sx={{ height: 386, width: '100%' }}>
                <DataGrid
                    rows={filteredBookings}
                    columns={columns}
                    getRowId={(r) => r._id}
                    initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                    pageSizeOptions={[10, 25, 50]}
                    rowHeight={60}
                    sx={{
                        '& .MuiDataGrid-cell:focus-within, & .MuiDataGrid-cell:focus': {
                            outline: 'none !important',
                        },
                        '& .MuiDataGrid-columnHeader:focus-within, & .MuiDataGrid-columnHeader:focus': {
                            outline: 'none !important',
                        },
                        '& .MuiDataGrid-cell':
                            { display: 'flex', alignItems: 'center' },
                        '& .MuiDataGrid-cell:not(.MuiDataGrid-cell--textLeft)': {
                            justifyContent: 'center',
                        },
                        '& .MuiDataGrid-columnHeader[data-field="_id"] .MuiDataGrid-columnHeaderTitleContainer': {
                            paddingLeft: '8px',
                        },
                    }}
                />
            </Box>

            <Dialog open={isDetailModalOpen} onClose={handleCloseDetailModal} maxWidth="md" fullWidth>
                <DialogTitle sx={{ pb: 1, borderBottom: '1px solid #eee' }}>
                    Chi tiết đơn đặt vé
                </DialogTitle>
                <DialogContent sx={{ bgcolor: '#f8fafc', p: 0 }}>
                    {viewingBookingId && <BookingDetailModal bookingId={viewingBookingId} ref={modalPrintRef} />}
                </DialogContent>
                <DialogActions sx={{ borderTop: 1, borderColor: 'divider', bgcolor: 'white' }}>
                    <Button onClick={handleCloseDetailModal}>Đóng</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

export default function BookingManagementPage() {
    return (
        <Suspense fallback={
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        }>
            <BookingManagementContent />
        </Suspense>
    );
}