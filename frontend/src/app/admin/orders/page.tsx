"use client";

import React, { useState, useEffect, useMemo, useRef, Suspense } from "react";
import { useReactToPrint } from "react-to-print";
import { useSearchParams } from "next/navigation";
import Cookies from "js-cookie";
import {
    Box,
    Typography,
    CircularProgress,
    Alert,
    IconButton,
    Tooltip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Snackbar,
    Select,
    MenuItem,
    Chip,
    Button,
    TextField,
    Grid,
    FormControl,
    InputLabel,
} from "@mui/material";
import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { Visibility, PrintOutlined } from "@mui/icons-material";

// API
import { getAllOrdersAPI, updateOrderStatusAPI } from "@/api/orders";
import { getMe } from "@/api/auth";
import { Order } from "@/types/Order";
import OrderDetailModal, { OrderDetailModalHandle } from "./OrderDetailModal";

const getStatusColor = (status: string) => {
    switch (status) {
        case "Delivered": return "success";
        case "Processing": return "secondary";
        case "Shipped": return "info";
        case "Pending": return "warning";
        case "Cancelled": return "error";
        default: return "default";
    }
};

function OrderManagementContent() {
    // Data states
    const [orders, setOrders] = useState<Order[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Permission state
    const searchParams = useSearchParams();
    const token = Cookies.get("token");
    const [userPermissions, setUserPermissions] = useState<string[]>([]);

    // UI states
    const [snackbar, setSnackbar] = useState<{ open: boolean, message: string, severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' });
    const [searchText, setSearchText] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [startDate, setStartDate] = useState<string>("");
    const [endDate, setEndDate] = useState<string>("");

    // Modal states
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [viewingOrderId, setViewingOrderId] = useState<string | null>(null);
    const [isPrinting, setIsPrinting] = useState(false);
    const modalPrintRef = useRef<OrderDetailModalHandle | null>(null);

    useEffect(() => {
        const searchParam = searchParams.get("search");
        if (searchParam) {
            setSearchText(searchParam);
        }
    }, [searchParams]);
    // Fetch initial data
    const loadInitialData = async () => {
        if (!token) {
            setError("Bạn không có quyền truy cập trang này.");
            setIsLoading(false);
            return;
        }
        try {
            setIsLoading(true);
            setError(null);
            const [ordersData, meData] = await Promise.all([
                getAllOrdersAPI(token),
                getMe(token)
            ]);

            setOrders(ordersData);
        } catch (err: any) {
            if (err.response?.status === 403) {
                setError("Bạn không có quyền xem danh sách đơn hàng.");
            } else {
                setError("Không thể tải dữ liệu đơn hàng. Vui lòng thử lại sau.");
            }
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadInitialData();
    }, [token]);

    // Handlers
    const handleViewClick = (orderId: string) => {
        setViewingOrderId(orderId);
        setIsDetailModalOpen(true);
    };
    const handlePrintClick = (orderId: string) => {
        setViewingOrderId(orderId);
        setIsDetailModalOpen(true);
        setTimeout(() => {
            if (modalPrintRef.current) {
                modalPrintRef.current.triggerPrint();
            }
        }, 400);
    };
    const handleCloseDetailModal = () => {
        setIsDetailModalOpen(false);
        setViewingOrderId(null);
        setIsPrinting(false);
    };

    const handleStatusChange = async (orderId: string, newStatus: Order['status']) => {
        if (!token) {
            setSnackbar({ open: true, message: "Bạn không có quyền cập nhật trạng thái.", severity: 'error' });
            return;
        }

        setOrders(prev =>
            prev.map(order =>
                order._id === orderId ? { ...order, status: newStatus } : order
            )
        );

        try {
            // Gọi API
            await updateOrderStatusAPI(orderId, newStatus, token);
            setSnackbar({ open: true, message: "Cập nhật trạng thái thành công!", severity: 'success' });
            loadInitialData();
        } catch (err) {
            console.error(err);
            setSnackbar({ open: true, message: "Lỗi! Không thể cập nhật trạng thái.", severity: 'error' });
            // Rollback
            loadInitialData();
        }
    };

    useEffect(() => {
        if (isPrinting && isDetailModalOpen && modalPrintRef.current) {
            modalPrintRef.current.triggerPrint();
            setIsPrinting(false);
        }
    }, [isPrinting, isDetailModalOpen]);

    // Filter orders
    const filteredOrders = useMemo(() => {
        return orders.filter((order) => {
            if (statusFilter !== "all" && order.status !== statusFilter) {
                return false;
            }

            if (startDate || endDate) {
                const orderDate = new Date(order.createdAt);

                if (startDate) {
                    const start = new Date(startDate);
                    start.setHours(0, 0, 0, 0);
                    if (orderDate < start) return false;
                }

                if (endDate) {
                    const end = new Date(endDate);
                    end.setHours(23, 59, 59, 999);
                    if (orderDate > end) return false;
                }
            }
            const search = searchText.toLowerCase();
            if (search) {
                const customerName = (order.customer as any)?.user?.name?.toLowerCase() || '';
                const orderIdMatch = order._id.toLowerCase().includes(search);
                const customerNameMatch = customerName.includes(search);
                if (!(orderIdMatch || customerNameMatch)) return false;
            }

            return true;
        });
    }, [orders, searchText, statusFilter, startDate, endDate]);


    const columns: GridColDef[] = [
        {
            field: "_id",
            headerName: "Mã Đơn Hàng",
            width: 240,
            renderCell: (params: GridRenderCellParams) => (
                <Typography variant="body2" sx={{ fontFamily: "monospace", marginLeft: "8px" }}>
                    {params.value}
                </Typography>
            )
        },
        {
            field: "customer",
            headerName: "Tên Khách Hàng",
            flex: 1,
            minWidth: 180,
            renderCell: (params: GridRenderCellParams) => (
                <Typography>{(params.value as any)?.user?.name || "N/A"}</Typography>
            )
        },
        {
            field: "createdAt",
            headerName: "Ngày Đặt",
            width: 140,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params: GridRenderCellParams) => (
                <Typography variant="body2">
                    {new Date(params.value).toLocaleDateString("vi-VN")}
                </Typography>
            ),
        },
        {
            field: "totalAmount",
            headerName: "Tổng Tiền",
            width: 150,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params: GridRenderCellParams) => (
                <Typography variant="body2" fontWeight="bold">
                    {params.value.toLocaleString("vi-VN")} đ
                </Typography>
            ),
        },
        {
            field: "status",
            headerName: "Trạng thái",
            width: 150,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params: GridRenderCellParams) => (
                <Select
                    value={params.value}
                    onChange={(e) => handleStatusChange(params.row._id, e.target.value as Order['status'])}
                    onClick={(e) => e.stopPropagation()}
                    onMouseDown={(e) => e.stopPropagation()}

                    fullWidth
                    size="small"
                    sx={{
                        '& .MuiOutlinedInput-notchedOutline': { border: 0 },
                        '&:hover .MuiOutlinedInput-notchedOutline': { border: '1px solid #ddd' },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderWidth: 1 },
                    }}
                    renderValue={(selectedValue) => (
                        <Chip
                            label={selectedValue}
                            color={getStatusColor(selectedValue)}
                            size="small"
                            sx={{ fontWeight: 500 }}
                        />
                    )}
                >
                    <MenuItem value={"Pending"}>Pending</MenuItem>
                    <MenuItem value={"Processing"}>Processing</MenuItem>
                    <MenuItem value={"Shipped"}>Shipped</MenuItem>
                    <MenuItem value={"Delivered"}>Delivered</MenuItem>
                    <MenuItem value={"Cancelled"}>Cancelled</MenuItem>
                </Select>
            )
        },
        {
            field: "actions",
            headerName: "Hành Động",
            width: 120,
            sortable: false,
            align: "center",
            headerAlign: "center",
            renderCell: (params: GridRenderCellParams) => (
                <Box>
                    <Tooltip title="Xem chi tiết">
                        <IconButton onClick={() => handleViewClick(params.row._id as string)}>
                            <Visibility fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="In đơn hàng">
                        <IconButton onClick={() => handlePrintClick(params.row._id as string)}>
                            <PrintOutlined fontSize="small" color="info" />
                        </IconButton>
                    </Tooltip>
                </Box>
            ),
        },
    ];

    if (isLoading) {
        return (
            <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh" }}>
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return <Alert severity="error" sx={{ m: 4 }}>{error}</Alert>;
    }

    return (
        <div>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                <Typography variant="h5" component="h1" fontWeight="bold">
                    QUẢN LÝ ĐƠN HÀNG
                </Typography>
            </Box>

            {/* Toolbar */}
            <Box sx={{ mb: 2 }}>
                <Grid container spacing={2} alignItems="center">
                    <Grid size={{ xs: 12, md: 5 }}>
                        <TextField
                            label="Tìm kiếm (Mã ĐH, Tên khách hàng)..."
                            variant="outlined"
                            size="small"
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            fullWidth
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 2 }}>
                        <FormControl fullWidth size="small">
                            <InputLabel>Trạng thái</InputLabel>
                            <Select
                                value={statusFilter}
                                label="Trạng thái"
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <MenuItem value={"all"}>Tất cả</MenuItem>
                                <MenuItem value={"Pending"}>Pending</MenuItem>
                                <MenuItem value={"Processing"}>Processing</MenuItem>
                                <MenuItem value={"Shipped"}>Shipped</MenuItem>
                                <MenuItem value={"Delivered"}>Delivered</MenuItem>
                                <MenuItem value={"Cancelled"}>Cancelled</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid size={{ xs: 12, md: 2 }}>
                        <TextField
                            label="Từ ngày"
                            type="date"
                            size="small"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            InputLabelProps={{ shrink: true }}
                            fullWidth
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 2 }}>
                        <TextField
                            label="Đến ngày"
                            type="date"
                            size="small"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            InputLabelProps={{ shrink: true }}
                            fullWidth
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 1 }}>
                        <Button
                            fullWidth
                            variant="outlined"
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
            </Box>

            {/* DataGrid */}
            <Box sx={{ height: 386, width: "100%" }}>
                <DataGrid
                    rows={filteredOrders}
                    columns={columns}
                    getRowId={(row) => row._id}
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

            {/* View Order Modal */}
            <Dialog
                open={isDetailModalOpen}
                onClose={handleCloseDetailModal}
                fullWidth
                maxWidth="lg"
            >
                <DialogTitle sx={{ pb: 1, borderBottom: '1px solid #eee' }}>
                    Chi tiết đơn hàng
                </DialogTitle>
                <DialogContent sx={{ p: { xs: 1, md: 2 }, bgcolor: '#f9f9f9' }}>
                    {viewingOrderId && (
                        <OrderDetailModal orderId={viewingOrderId} ref={modalPrintRef} />
                    )}
                </DialogContent>
                <DialogActions sx={{ borderTop: '1px solid #eee' }}>
                    <Button onClick={handleCloseDetailModal}>Đóng</Button>
                </DialogActions>
            </Dialog>

            {/* Snackbar */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: '100%' }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </div >
    );
}

export default function OrderManagementPage() {
    return (
        <Suspense fallback={
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        }>
            <OrderManagementContent />
        </Suspense>
    );
}