"use client";

import React, { useState, useEffect, useMemo } from "react";
import Cookies from "js-cookie";
import {
    Box,
    Typography,
    Button,
    TextField,
    CircularProgress,
    Alert,
    IconButton,
    Tooltip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    Snackbar,
    Switch,
    Grid,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
} from "@mui/material";
import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import {
    AddCircleOutline,
    Edit,
    Delete,
} from "@mui/icons-material";

import { fetchVouchers, deleteVoucher, createVoucher, updateVoucher } from "@/api/vouchers";
import { Voucher } from "@/types/Voucher";
import VoucherFormModal from "./VoucherFormModal";

const formatDate = (date: Date | string | undefined): string => {
    if (!date) return "N/A";
    try {
        return new Date(date).toLocaleDateString('vi-VN', {
            day: '2-digit', month: '2-digit', year: 'numeric'
        });
    } catch (e) {
        return "Invalid Date";
    }
};

const formatDiscount = (voucher: Voucher): string => {
    if (voucher.discountType === 'PERCENT') {
        let text = `${voucher.discountValue}%`;
        if (voucher.maxDiscountAmount) {
            text += ` (Tối đa ${voucher.maxDiscountAmount.toLocaleString('vi-VN')}đ)`;
        }
        return text;
    } else if (voucher.discountType === 'FIXED') {
        return `${voucher.discountValue.toLocaleString('vi-VN')}đ`;
    }
    return "N/A";
};

export default function VoucherManagementPage() {
    const [vouchers, setVouchers] = useState<Voucher[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Permission state
    const token = Cookies.get("token");
    const hasPermission = !!token;

    // UI states
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [selectedVoucherId, setSelectedVoucherId] = useState<string | null>(null);
    const [snackbar, setSnackbar] = useState<{ open: boolean, message: string, severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' });

    // Filter
    const [searchText, setSearchText] = useState("");
    const [filterDiscountType, setFilterDiscountType] = useState<"ALL" | "PERCENT" | "FIXED">("ALL");
    const [filterIsActive, setFilterIsActive] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");

    // Modal states
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [editingVoucher, setEditingVoucher] = useState<Voucher | null>(null);

    // Fetch initial data
    const loadInitialData = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const vouchersData = await fetchVouchers();
            setVouchers(vouchersData);
        } catch (err: any) {
            setError("Không thể tải dữ liệu voucher. Vui lòng thử lại sau.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadInitialData();
    }, []);
    const handleToggleActive = async (id: string, newStatus: boolean) => {
        if (!token) { // Use existing token check
            setSnackbar({ open: true, message: "Yêu cầu xác thực. Vui lòng đăng nhập lại.", severity: 'error' });
            return;
        }
        // Optimistic UI Update
        const originalVouchers = [...vouchers];
        setVouchers(vouchers.map((v) => v.id === id ? { ...v, isActive: newStatus } : v));

        try {
            await updateVoucher(id, { isActive: newStatus }, token);
            setSnackbar({ open: true, message: "Cập nhật trạng thái voucher thành công!", severity: 'success' });
        } catch (err: any) {
            // Revert UI on error
            setVouchers(originalVouchers);
            setSnackbar({ open: true, message: err.message || "Cập nhật thất bại.", severity: 'error' });
            console.error("Failed to update voucher status:", err);
        }
    };

    const handleDeleteClick = (id: string) => {
        setSelectedVoucherId(id);
        setDeleteConfirmOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!selectedVoucherId || !token) {
            setSnackbar({ open: true, message: "Yêu cầu xác thực.", severity: 'error' });
            return;
        }
        try {
            await deleteVoucher(selectedVoucherId, token);
            setVouchers(vouchers.filter((v) => v.id !== selectedVoucherId));
            setSnackbar({ open: true, message: "Xóa voucher thành công!", severity: 'success' });
        } catch (err: any) {
            setSnackbar({ open: true, message: err.message || "Xóa voucher thất bại.", severity: 'error' });
        } finally {
            setDeleteConfirmOpen(false);
            setSelectedVoucherId(null);
        }
    };

    const handleAddNewClick = () => {
        setEditingVoucher(null);
        setIsFormModalOpen(true);
    };

    const handleEditClick = (voucher: Voucher) => {
        setEditingVoucher(voucher);
        setIsFormModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsFormModalOpen(false);
        setEditingVoucher(null);
    };

    const handleSaveVoucher = async (formData: Partial<Voucher>) => {
        if (!token) {
            setSnackbar({ open: true, message: "Hết hạn phiên.", severity: 'error' });
            return;
        }

        try {
            if (editingVoucher) {
                await updateVoucher(editingVoucher.id, formData, token);
                setSnackbar({ open: true, message: "Cập nhật voucher thành công!", severity: 'success' });
            } else {
                await createVoucher(formData, token);
                setSnackbar({ open: true, message: "Thêm voucher thành công!", severity: 'success' });
            }
            loadInitialData();
            handleCloseModal();
        } catch (err: any) {
            setSnackbar({ open: true, message: err.message || "Lưu thất bại.", severity: 'error' });
        }
    };

    // Filter vouchers based on search text (code or description)
    const filteredVouchers = useMemo(() => {

        return vouchers.filter((voucher) => {
            const codeMatch = voucher.voucherCode.toLowerCase().includes(searchText.toLowerCase());
            const descMatch = voucher.description.toLowerCase().includes(searchText.toLowerCase());
            const textMatch = codeMatch || descMatch;
            const typeMatch = filterDiscountType === 'ALL' || voucher.discountType === filterDiscountType;
            const activeDbMatch = filterIsActive === 'ALL' ||
                (filterIsActive === 'ACTIVE' && voucher.isActive) ||
                (filterIsActive === 'INACTIVE' && !voucher.isActive);

            return textMatch && typeMatch && activeDbMatch;
        });
    }, [vouchers, searchText, filterDiscountType, filterIsActive]);

    // Columns for DataGrid
    const columns: GridColDef<Voucher>[] = [
        {
            field: "voucherCode",
            headerName: "Voucher",
            flex: 1,
            width: 120,
            headerAlign: "left",
            align: "left",
            renderCell: (params: GridRenderCellParams) => (
                <Typography variant="body2" fontWeight="medium" sx={{ pl: 2 }}>
                    {params.value}
                </Typography>
            )
        },
        {
            field: "description",
            headerName: "Mô tả",

            minWidth: 150,
            headerAlign: "left",
            align: "left",
        },
        {
            field: "discountValue",
            headerName: "Giá trị giảm",
            width: 180,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params: GridRenderCellParams<Voucher>) => formatDiscount(params.row)
        },
        {
            field: "minOrderAmount",
            headerName: "Đơn tối thiểu",
            width: 120,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params: GridRenderCellParams) => params.value > 0 ? `${params.value.toLocaleString('vi-VN')}đ` : 'Không'
        },
        {
            field: "usage",
            headerName: "Sử dụng",
            width: 80,
            sortable: false,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params: GridRenderCellParams<Voucher>) => `${params.row.usedCount} / ${params.row.usageLimit}`
        },
        {
            field: "startDate",
            headerName: "Ngày bắt đầu",
            width: 130,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params: GridRenderCellParams) => formatDate(params.value)
        },
        {
            field: "endDate",
            headerName: "Ngày kết thúc",
            width: 130,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params: GridRenderCellParams) => formatDate(params.value)
        },
        {
            field: "isActive",
            headerName: "Trạng thái",
            width: 120,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params: GridRenderCellParams<Voucher>) => {
                return (
                    <Tooltip title={(params.row.isActive ? "Đang hoạt động" : "Bị vô hiệu hóa")}>
                        <Box>
                            <Switch
                                checked={!!params.value}
                                onChange={(e) => handleToggleActive(params.row.id, e.target.checked)}
                                disabled={!hasPermission}
                                color="primary"
                            />
                        </Box>
                    </Tooltip>

                );
            }
        },
        {
            field: "actions",
            headerName: "Hành Động",
            width: 120,
            sortable: false,
            align: "center",
            headerAlign: "center",
            renderCell: (params: GridRenderCellParams<Voucher>) => (
                <Box>
                    <Tooltip title="Chỉnh sửa">
                        <IconButton onClick={() => handleEditClick(params.row)} disabled={!hasPermission}>
                            <Edit fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Xóa">
                        <IconButton onClick={() => handleDeleteClick(params.row.id)} color="error" disabled={!hasPermission}>
                            <Delete fontSize="small" />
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
                    QUẢN LÝ VOUCHER
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<AddCircleOutline />}
                    onClick={handleAddNewClick}
                    disabled={!hasPermission}
                >
                    Thêm Voucher
                </Button>
            </Box>

            {/* Toolbar */}
            <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid size={{ xs: 12, md: 5 }}>
                    <TextField
                        label="Tìm kiếm voucher..."
                        variant="outlined"
                        size="small"
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        fullWidth
                    />
                </Grid>
                <Grid size={3}>
                    <FormControl size="small" fullWidth>
                        <InputLabel>Loại giảm giá</InputLabel>
                        <Select
                            value={filterDiscountType}
                            label="Loại giảm giá"
                            onChange={(e) => setFilterDiscountType(e.target.value as any)}
                        >
                            <MenuItem value="ALL">Tất cả</MenuItem>
                            <MenuItem value="PERCENT">Phần trăm (%)</MenuItem>
                            <MenuItem value="FIXED">Số tiền cố định (VND)</MenuItem>
                        </Select>
                    </FormControl>
                </Grid>
                <Grid size={3}>
                    <FormControl size="small" fullWidth>
                        <InputLabel>Trạng thái</InputLabel>
                        <Select
                            value={filterIsActive}
                            label="Trạng thái DB"
                            onChange={(e) => setFilterIsActive(e.target.value as any)}
                        >
                            <MenuItem value="ALL">Tất cả</MenuItem>
                            <MenuItem value="ACTIVE">Đang hoạt động</MenuItem>
                            <MenuItem value="INACTIVE">Bị vô hiệu hóa</MenuItem>
                        </Select>
                    </FormControl>
                </Grid>

                <Grid size={1}>
                    <Button
                        variant="outlined"
                        color="primary"
                        onClick={() => {
                            setSearchText("");
                            setFilterDiscountType("ALL");
                            setFilterIsActive("ALL");
                        }}
                        fullWidth
                        sx={{ height: "40px" }}
                    >
                        Reset
                    </Button>
                </Grid>
            </Grid>

            {/* DataGrid */}
            <Box sx={{ height: 386, width: "100%" }}>
                <DataGrid
                    rows={filteredVouchers}
                    columns={columns}
                    getRowId={(row) => row.id}
                    initialState={{
                        pagination: { paginationModel: { pageSize: 10 } },
                        sorting: { sortModel: [{ field: 'createdAt', sort: 'desc' }] },
                        columns: {
                            columnVisibilityModel: {
                                description: false,
                            },
                        },
                    }}
                    pageSizeOptions={[10, 25, 50]}
                    rowHeight={60}
                    sx={{
                        '& .MuiDataGrid-cell:focus-within, & .MuiDataGrid-cell:focus': {
                            outline: 'none !important',
                        },
                        '& .MuiDataGrid-columnHeader:focus-within, & .MuiDataGrid-columnHeader:focus': {
                            outline: 'none !important',
                        },
                        '& .MuiDataGrid-cell': { display: 'flex', alignItems: 'center' },
                        '& .MuiDataGrid-cell:not(.MuiDataGrid-cell--textLeft)': { justifyContent: 'center' },
                        '& .MuiDataGrid-columnHeader[data-field="voucherCode"] .MuiDataGrid-columnHeaderTitleContainer': { paddingLeft: '16px' },
                    }}
                />
            </Box>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
                <DialogTitle>Xác nhận xoá voucher?</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Hành động này không thể hoàn tác. Bạn có chắc chắn muốn xoá voucher này không?
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteConfirmOpen(false)}>Hủy</Button>
                    <Button onClick={handleDeleteConfirm} color="error" autoFocus disabled={!hasPermission}>
                        Xác Nhận Xóa
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Voucher Form Modal */}
            <VoucherFormModal
                open={isFormModalOpen}
                onClose={handleCloseModal}
                onSave={handleSaveVoucher}
                voucherToEdit={editingVoucher}
            />

            {/* Snackbar */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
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