"use client";

import React, { useState, useEffect, useMemo } from "react";
import Cookies from "js-cookie";
import Image from "next/image";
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
} from "@mui/material";
import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import {
    AddCircleOutline,
    Edit,
    Delete,
} from "@mui/icons-material";

import { fetchSliders, deleteSlider, createSlider, updateSlider } from "@/api/slider";
import { Slider } from "@/types/Slider";
import SliderFormModal from "./SliderFormModal";

export default function SliderManagementPage() {
    // Data states
    const [sliders, setSliders] = useState<Slider[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Permission state
    const token = Cookies.get("token");
    const hasPermission = !!token;

    // UI states
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [selectedSliderId, setSelectedSliderId] = useState<string | null>(null);
    const [snackbar, setSnackbar] = useState<{ open: boolean, message: string, severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' });
    const [searchText, setSearchText] = useState("");

    // Modal states
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [editingSlider, setEditingSlider] = useState<Slider | null>(null);

    // Fetch initial data
    const loadInitialData = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const slidersData = await fetchSliders();
            setSliders(slidersData);
        } catch (err: any) {
            setError("Không thể tải dữ liệu. Vui lòng thử lại sau.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadInitialData();
    }, []);

    // Handlers
    const handleDeleteClick = (slug: string) => {
        setSelectedSliderId(slug);
        setDeleteConfirmOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!selectedSliderId || !token) {
            setSnackbar({ open: true, message: "Yêu cầu xác thực. Vui lòng đăng nhập lại.", severity: 'error' });
            return;
        }
        try {
            await deleteSlider(selectedSliderId, token);
            setSliders(sliders.filter((s) => s.slug !== selectedSliderId));
            setSnackbar({ open: true, message: "Xóa thành công!", severity: 'success' });
            loadInitialData();
        } catch (err: any) {
            const defaultMsg = "Xóa thất bại.";
            setSnackbar({ open: true, message: (err.message || defaultMsg), severity: 'error' });
        } finally {
            setDeleteConfirmOpen(false);
            setSelectedSliderId(null);
        }
    };

    const handleAddNewClick = () => {
        setEditingSlider(null);
        setIsFormModalOpen(true);
    };

    const handleEditClick = (slider: Slider) => {
        setEditingSlider(slider);
        setIsFormModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsFormModalOpen(false);
        setEditingSlider(null);
    };

    const handleSaveSlider = async (formData: Partial<Slider>) => {
        if (!token) {
            setSnackbar({ open: true, message: "Hết hạn phiên hoặc không có quyền. Vui lòng đăng nhập lại.", severity: 'error' });
            return;
        }

        try {
            if (editingSlider) {
                // CẬP NHẬT: Dùng slug để update
                await updateSlider(editingSlider.id, formData, token);
                setSnackbar({ open: true, message: "Cập nhật slider thành công!", severity: 'success' });
            } else {
                await createSlider(formData, token);
                setSnackbar({ open: true, message: "Thêm slider thành công!", severity: 'success' });
            }
            loadInitialData();
            handleCloseModal();
        } catch (err: any) {
            setSnackbar({ open: true, message: err.message || "Lưu thất bại.", severity: 'error' });
        }
    };

    // Filter sliders
    const filteredSliders = useMemo(() => {
        return sliders.filter((slider) => {
            const titleMatch = slider.title.toLowerCase().includes(searchText.toLowerCase());
            const slugMatch = slider.slug.toLowerCase().includes(searchText.toLowerCase());
            return titleMatch || slugMatch;
        });
    }, [sliders, searchText]);

    // Columns cho DataGrid
    const columns: GridColDef[] = [
        {
            field: "image",
            headerName: "Ảnh",
            width: 120,
            sortable: false,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params: GridRenderCellParams) => (
                <Image
                    src={params.value || "https://placehold.co/150x100/EEE/31343C?text=N/A"}
                    alt={params.row.title}
                    width={60}
                    height={60}
                    style={{ borderRadius: '4px', objectFit: 'cover' }}
                />
            ),
        },
        {
            field: "title",
            headerName: "Tiêu Đề",
            flex: 1,
            minWidth: 200,
        },
        {
            field: "slug",
            headerName: "Slug",
            flex: 1,
            minWidth: 150,
        },
        // XÓA: Cột đếm sản phẩm
        {
            field: "actions",
            headerName: "Hành Động",
            minWidth: 120, // Giảm độ rộng
            sortable: false,
            align: "center",
            headerAlign: "center",
            renderCell: (params: GridRenderCellParams) => (
                <Box>
                    {/* XÓA: Nút xem */}
                    <Tooltip title="Chỉnh sửa">
                        <span>
                            <IconButton onClick={() => handleEditClick(params.row as Slider)} disabled={!hasPermission}>
                                <Edit fontSize="small" />
                            </IconButton>
                        </span>
                    </Tooltip>
                    <Tooltip title="Xóa">
                        <span>
                            {/* CẬP NHẬT: Dùng params.row.slug */}
                            <IconButton onClick={() => handleDeleteClick(params.row.id)} color="error" disabled={!hasPermission}>
                                <Delete fontSize="small" />
                            </IconButton>
                        </span>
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
                    QUẢN LÝ SLIDER (HEADERS)
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<AddCircleOutline />}
                    onClick={handleAddNewClick}
                    disabled={!hasPermission}
                >
                    Thêm Slider
                </Button>
            </Box>

            {/* Toolbar */}
            <Box sx={{ mb: 2 }}>
                <TextField
                    label="Tìm kiếm slider (tiêu đề, slug)..."
                    variant="outlined"
                    size="small"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    sx={{ width: '400px' }}
                />
            </Box>

            {/* DataGrid */}
            <Box sx={{ height: 386, width: "100%" }}>
                <DataGrid
                    rows={filteredSliders}
                    columns={columns}
                    getRowId={(row) => row.id}
                    initialState={{ pagination: { paginationModel: { pageSize: 5 } } }}
                    pageSizeOptions={[5, 10, 25]}
                    rowHeight={80}
                    sx={{
                        '& .MuiDataGrid-cell:focus-within, & .MuiDataGrid-cell:focus': {
                            outline: 'none !important',
                        },
                        '& .MuiDataGrid-columnHeader:focus-within, & .MuiDataGrid-columnHeader:focus': {
                            outline: 'none !important',
                        },
                        '& .MuiDataGrid-cell': { display: 'flex', alignItems: 'center' },
                        '& .MuiDataGrid-cell:not(.MuiDataGrid-cell--textLeft)': { justifyContent: 'center' },
                    }}
                />
            </Box>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
                <DialogTitle>Xác nhận xoá slider?</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Hành động này không thể hoàn tác. Bạn có chắc chắn muốn xoá?
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteConfirmOpen(false)}>Hủy</Button>
                    <Button onClick={handleDeleteConfirm} color="error" autoFocus disabled={!hasPermission}>
                        Xác Nhận Xóa
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Slider Form Modal */}
            <SliderFormModal
                open={isFormModalOpen}
                onClose={handleCloseModal}
                onSave={handleSaveSlider}
                sliderToEdit={editingSlider}
            />

            {/* XÓA: View Details Modal */}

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