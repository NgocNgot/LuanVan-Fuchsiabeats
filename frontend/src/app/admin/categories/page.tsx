// admin/categories/page.tsx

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
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
} from "@mui/material";
import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import {
    AddCircleOutline,
    Edit,
    Delete,
    Visibility,
    LinkOff,
} from "@mui/icons-material";

// API
import { fetchCategories, deleteCategory, createCategory, updateCategory } from "@/api/categories";
import { fetchProducts, updateProduct } from "@/api/products"; // Cần để unlink

// Types
import { Category } from "@/types/Category";
import { Product } from "@/types/Product";

// Components
import CategoryFormModal from "./CategoryFormModal";

export default function CategoryManagementPage() {
    // Data states
    const [categories, setCategories] = useState<Category[]>([]);
    const [products, setProducts] = useState<Product[]>([]); // State để chứa tất cả sản phẩm
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Permission state (Giống hệt products/page.tsx)
    const token = Cookies.get("token");
    const hasPermission = !!token;

    // UI states
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
    const [snackbar, setSnackbar] = useState<{ open: boolean, message: string, severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' });
    const [searchText, setSearchText] = useState("");

    // Modal states
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [viewingCategory, setViewingCategory] = useState<Category | null>(null);

    // Fetch initial data
    const loadInitialData = async () => {
        try {
            setIsLoading(true);
            setError(null);
            // Tải cả danh mục và sản phẩm
            const [categoriesData, productsData] = await Promise.all([
                fetchCategories(),
                fetchProducts() // Lấy tất cả sản phẩm để lọc trong modal "View"
            ]);
            setCategories(categoriesData);
            setProducts(productsData);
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
    const handleDeleteClick = (id: string) => {
        setSelectedCategoryId(id);
        setDeleteConfirmOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!selectedCategoryId || !token) { //
            setSnackbar({ open: true, message: "Yêu cầu xác thực. Vui lòng đăng nhập lại.", severity: 'error' });
            return;
        }
        try {
            await deleteCategory(selectedCategoryId, token);
            setCategories(categories.filter((c) => c.id !== selectedCategoryId));
            setSnackbar({ open: true, message: "Xóa danh mục thành công!", severity: 'success' });
        } catch (err: any) {
            // Hiển thị lỗi từ backend (ví dụ: "Không thể xóa vì còn sản phẩm")
            setSnackbar({ open: true, message: err.message || "Xóa danh mục thất bại.", severity: 'error' });
        } finally {
            setDeleteConfirmOpen(false);
            setSelectedCategoryId(null);
        }
    };

    const handleAddNewClick = () => {
        setEditingCategory(null);
        setIsFormModalOpen(true);
    };

    const handleEditClick = (category: Category) => {
        setEditingCategory(category);
        setIsFormModalOpen(true);
    };

    const handleViewClick = (category: Category) => {
        setViewingCategory(category);
        setIsDetailModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsFormModalOpen(false);
        setIsDetailModalOpen(false);
        setEditingCategory(null);
        setViewingCategory(null);
    };

    const handleSaveCategory = async (formData: Partial<Category>) => {
        if (!token) {
            setSnackbar({ open: true, message: "Hết hạn phiên. Vui lòng đăng nhập lại.", severity: 'error' });
            return;
        }

        try {
            if (editingCategory) {
                await updateCategory(editingCategory.id, formData, token);
                setSnackbar({ open: true, message: "Cập nhật danh mục thành công!", severity: 'success' });
            } else {
                await createCategory(formData, token);
                setSnackbar({ open: true, message: "Thêm danh mục thành công!", severity: 'success' });
            }
            loadInitialData();
            handleCloseModal();
        } catch (err: any) {
            setSnackbar({ open: true, message: err.message || "Lưu thất bại.", severity: 'error' });
        }
    };

    const handleUnlinkProductClick = async (productId: string) => {
        if (!token) {
            setSnackbar({ open: true, message: "Bạn không có quyền cập nhật sản phẩm.", severity: 'error' });
            return;
        }
        try {
            await updateProduct(productId, { category: null } as any, token);
            setProducts(prevProducts =>
                prevProducts.map(p =>
                    p.id === productId ? { ...p, category: null } : p
                )
            );
            setSnackbar({ open: true, message: "Đã gỡ sản phẩm khỏi danh mục.", severity: 'success' });
        } catch (err: any) {
            setSnackbar({ open: true, message: err.message || "Gỡ thất bại.", severity: 'error' });
        }
    };

    const filteredCategories = useMemo(() => {
        return categories.filter((category) => {
            return category.name.toLowerCase().includes(searchText.toLowerCase());
        });
    }, [categories, searchText]);


    const columns: GridColDef[] = [
        {
            field: "name",
            headerName: "Tên Danh Mục",
            flex: 1,
            minWidth: 250,
            headerAlign: "left",
            align: "left",
            renderCell: (params: GridRenderCellParams) => (
                <Box sx={{ paddingLeft: '16px' }}>
                    {params.value}
                </Box>
            )
        },
        {
            field: "productCount",
            headerName: "Số lượng sản phẩm",
            width: 250,
            headerAlign: 'center',
            align: 'center',
            sortable: false,
            renderCell: (params: GridRenderCellParams) => {
                const count = products.filter(p => p.category?.id === params.row.id || p.category === params.row.id).length;
                return (
                    <Typography>
                        {count}
                    </Typography>
                );
            }
        },
        {
            field: "actions",
            headerName: "Hành Động",
            minWidth: 200,
            sortable: false,
            align: "center",
            headerAlign: "center",
            renderCell: (params: GridRenderCellParams) => (
                <Box>
                    <Tooltip title="Xem sản phẩm">
                        <IconButton onClick={() => handleViewClick(params.row as Category)}>
                            <Visibility fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Chỉnh sửa">
                        <IconButton onClick={() => handleEditClick(params.row as Category)} disabled={!hasPermission}> {/* */}
                            <Edit fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Xóa">
                        <IconButton onClick={() => handleDeleteClick(params.row.id)} color="error" disabled={!hasPermission}> {/* */}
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

    const associatedProducts = products.filter(p => p.category?.id === viewingCategory?.id || p.category === viewingCategory?.id);

    return (
        <div>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                <Typography variant="h5" component="h1" fontWeight="bold">
                    QUẢN LÝ DANH MỤC
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<AddCircleOutline />}
                    onClick={handleAddNewClick}
                    disabled={!hasPermission} //
                >
                    Thêm Danh Mục
                </Button>
            </Box>

            {/* Toolbar (Đơn giản hóa) */}
            <Box sx={{ mb: 2 }}>
                <TextField
                    label="Tìm kiếm danh mục..."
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
                    rows={filteredCategories}
                    columns={columns}
                    getRowId={(row) => row.id}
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
                        '& .MuiDataGrid-columnHeader[data-field="name"] .MuiDataGrid-columnHeaderTitleContainer': {
                            paddingLeft: '16px',
                        },
                    }}
                />
            </Box>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
                <DialogTitle>Xác nhận xoá danh mục?</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Hành động này không thể hoàn tác. Bạn có chắc chắn muốn xoá?<br />
                        (Lưu ý: Sẽ thất bại nếu vẫn còn sản phẩm thuộc danh mục này).
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteConfirmOpen(false)}>Hủy</Button>
                    <Button onClick={handleDeleteConfirm} color="error" autoFocus disabled={!hasPermission}> {/* */}
                        Xác Nhận Xóa
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Category Form Modal */}
            <CategoryFormModal
                open={isFormModalOpen}
                onClose={handleCloseModal}
                onSave={handleSaveCategory}
                categoryToEdit={editingCategory}
            />

            {/* View Details Modal */}
            <Dialog open={isDetailModalOpen} onClose={handleCloseModal} fullWidth maxWidth="sm">
                <DialogTitle>Sản phẩm trong: {viewingCategory?.name}</DialogTitle>
                <DialogContent>
                    {associatedProducts.length > 0 ? (
                        <List>
                            {associatedProducts.map(product => (
                                <ListItem key={product.id} divider>
                                    <ListItemText primary={product.name} />
                                    <ListItemSecondaryAction>
                                        <Tooltip title="Gỡ sản phẩm khỏi danh mục này">
                                            {/* Áp dụng logic permission tương tự */}
                                            <IconButton
                                                edge="end"
                                                aria-label="unlink"
                                                onClick={() => handleUnlinkProductClick(product.id)}
                                                disabled={!hasPermission}
                                            >
                                                <LinkOff />
                                            </IconButton>
                                        </Tooltip>
                                    </ListItemSecondaryAction>
                                </ListItem>
                            ))}
                        </List>
                    ) : (
                        <Typography sx={{ mt: 2 }}>Không có sản phẩm nào trong danh mục này.</Typography>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseModal}>Đóng</Button>
                </DialogActions>
            </Dialog>

            {/* Snackbar for notifications */}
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