"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import Cookies from "js-cookie";
import {
    Box,
    Typography,
    Button,
    Paper,
    TextField,
    CircularProgress,
    Alert,
    Switch,
    IconButton,
    Tooltip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Snackbar,
    Grid,
    Autocomplete
} from "@mui/material";
import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import {
    AddCircleOutline,
    Edit,
    Delete,
    Visibility,
} from "@mui/icons-material";
import { fetchProducts, deleteProduct, createProduct, updateProduct } from "@/api/products";
import ProductFormModal from "./ProductFormModal";
import { fetchArtists } from "@/api/artists";
import { fetchCategories } from "@/api/categories";
import { Product } from "@/types/Product";
import { Artist } from "@/types/Artist";
import { Category } from "@/types/Category";

// Helper functions
const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
    }).format(price);
};

const formatDate = (dateString: string | Date) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString('vi-VN');
}

export default function ProductManagementPage() {
    // Data and loading states
    const [products, setProducts] = useState<Product[]>([]);
    const [artists, setArtists] = useState<Artist[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const token = Cookies.get("token");
    const hasPermission = !!token;

    // UI states
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
    const [snackbar, setSnackbar] = useState<{ open: boolean, message: string, severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' });

    // Filtering states
    const [searchText, setSearchText] = useState("");
    const [filterStatus, setFilterStatus] = useState<"all" | "published" | "draft">("all");
    const [filterArtist, setFilterArtist] = useState<string>("all");
    const [filterCategory, setFilterCategory] = useState<string>("all");
    const [filterDateTo, setFilterDateTo] = useState<string>("");

    // Open modal states
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);

    // Fetch initial data
    const loadInitialData = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const [productsData, artistsData, categoriesData] = await Promise.all([
                fetchProducts(),
                fetchArtists(),
                fetchCategories()
            ]);
            setProducts(productsData);
            setArtists(artistsData);
            setCategories(categoriesData);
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
    const handleTogglePublished = async (id: string, newStatus: boolean) => {
        // const token = Cookies.get("token");
        if (!token) {
            setSnackbar({ open: true, message: "Yêu cầu xác thực. Vui lòng đăng nhập lại.", severity: 'error' });
            return;
        }
        const originalProducts = [...products];
        setProducts(products.map((p) => p.id === id ? { ...p, published: newStatus } : p));
        try {
            await updateProduct(id, { published: newStatus }, token);
            setSnackbar({ open: true, message: "Cập nhật trạng thái thành công!", severity: 'success' });
        } catch (err) {
            setProducts(originalProducts);
            setSnackbar({ open: true, message: "Cập nhật thất bại. Vui lòng thử lại.", severity: 'error' });
            console.log("Bắt lỗi hợp lệ nhưng không đỏ màn hình:", err.message);
        }
    };

    const handleDeleteClick = (id: string) => {
        setSelectedProductId(id);
        setDeleteConfirmOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!selectedProductId || !token) {
            setSnackbar({ open: true, message: "Yêu cầu xác thực. Vui lòng đăng nhập lại.", severity: 'error' });
            return;
        }
        try {
            await deleteProduct(selectedProductId, token);
            setProducts(products.filter((p) => p.id !== selectedProductId));
            setSnackbar({ open: true, message: "Xóa sản phẩm thành công!", severity: 'success' });
        } catch (err: any) {
            setSnackbar({ open: true, message: err.message || "Xóa sản phẩm thất bại.", severity: 'error' });
        } finally {
            setDeleteConfirmOpen(false);
            setSelectedProductId(null);
        }
    };

    const handleAddNewClick = () => {
        setEditingProduct(null);
        setIsModalOpen(true);
    };

    const handleEditClick = (product: Product) => {
        setEditingProduct(product);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingProduct(null);
    };
    const handleSaveProduct = async (formData: Partial<Product>) => {
        if (!token) {
            setSnackbar({ open: true, message: "Hết hạn phiên. Vui lòng đăng nhập lại.", severity: 'error' });
            return;
        }

        try {
            if (editingProduct) {
                await updateProduct(editingProduct.id, formData, token);
                setSnackbar({ open: true, message: "Cập nhật sản phẩm thành công!", severity: 'success' });
            } else {
                await createProduct(formData, token);
                setSnackbar({ open: true, message: "Thêm sản phẩm thành công!", severity: 'success' });
            }
            loadInitialData();
            handleCloseModal();
        } catch (err: any) {
            console.log(err);
            setSnackbar({ open: true, message: err.message || "Lưu thất bại. Vui lòng thử lại.", severity: 'error' });
            handleCloseModal();
        }
    };

    // Logic filter products
    const filteredProducts = useMemo(() => {
        return products.filter((product) => {
            const matchesStatus =
                filterStatus === 'all' ||
                (filterStatus === 'published' && product.published) ||
                (filterStatus === 'draft' && !product.published);

            const matchesSearch = product.name.toLowerCase().includes(searchText.toLowerCase());
            const matchesArtist = filterArtist === 'all' || product.artist?.id === filterArtist;
            const matchesCategory = filterCategory === 'all' || product.category?.id === filterCategory;
            const productDate = product.releaseDate ? new Date(product.releaseDate) : null;
            const toDate = filterDateTo ? new Date(filterDateTo) : null;
            if (toDate) toDate.setHours(23, 59, 59, 999);

            const matchesDate =
                !toDate || (productDate && productDate <= toDate);

            return matchesStatus && matchesSearch && matchesArtist && matchesCategory && matchesDate;
        });
    }, [products, searchText, filterStatus, filterArtist, filterCategory, filterDateTo]);

    // Columns for DataGrid
    const columns: GridColDef[] = [
        {
            field: "images",
            headerName: "Ảnh",
            width: 80,
            sortable: false,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params: GridRenderCellParams) => (
                <Image
                    src={
                        params.row.images?.[0]?.url ||
                        "https://placehold.co/100x100/EEE/31343C?text=N/A"
                    }
                    alt={params.row.name}
                    width={50}
                    height={50}
                    style={{ borderRadius: '4px', objectFit: 'cover' }}
                />
            ),
        },
        {
            field: "name", headerName: "Tên Sản Phẩm", flex: 1.5, minWidth: 250, headerAlign: "left",
            align: "left",
        },
        {
            field: "price",
            headerName: "Giá",
            minWidth: 150,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params: GridRenderCellParams) => formatPrice(params.value),
        },
        { field: "stock", headerName: "Tồn Kho", width: 90, headerAlign: 'center', align: 'center' },
        {
            field: "releaseDate",
            headerName: "Ngày phát hành",
            minWidth: 140,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params: GridRenderCellParams) => formatDate(params.value)
        },
        {
            field: "published",
            headerName: "Trạng thái",
            minWidth: 100,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params: GridRenderCellParams) => (
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <Switch
                        checked={!!params.value}
                        onChange={(e) => handleTogglePublished(params.row.id, e.target.checked)}
                        color="primary"
                        disabled={!hasPermission}
                    />
                </Box>
            ),
        },
        {
            field: "actions",
            headerName: "Hành Động",
            minWidth: 140,
            sortable: false,
            align: "center",
            headerAlign: "center",
            renderCell: (params: GridRenderCellParams) => (
                <Box>
                    <Tooltip title="Xem chi tiết">
                        <IconButton component={Link} href={`/product/${params.row.slug}`} target="_blank">
                            <Visibility fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Chỉnh sửa">
                        <IconButton onClick={() => handleEditClick(params.row as Product)} disabled={!hasPermission}>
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
                    QUẢN LÝ SẢN PHẨM
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<AddCircleOutline />}
                    onClick={handleAddNewClick}
                    disabled={!hasPermission}
                >
                    Thêm Sản Phẩm
                </Button>
            </Box>

            {/* Toolbar */}
            <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid size={3}>
                    <TextField
                        label="Tìm kiếm sản phẩm..."
                        variant="outlined"
                        size="small"
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        fullWidth
                    />
                </Grid>

                <Grid size={2}>
                    <Autocomplete
                        options={[{ id: "all", name: "Tất cả" }, ...artists]} // thêm option "Tất cả"
                        getOptionLabel={(option) => option.name}
                        value={
                            artists.find((a) => a.id === filterArtist) ||
                            (filterArtist === "all" ? { id: "all", name: "Tất cả" } : null)
                        }
                        onChange={(_, newValue) =>
                            setFilterArtist(newValue ? newValue.id : "all")
                        }
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Nghệ sĩ"
                                size="small"
                                fullWidth
                                placeholder="Tìm nghệ sĩ..."
                            />
                        )}
                        clearOnEscape

                    />
                </Grid>

                <Grid size={2}>
                    <FormControl size="small" fullWidth>
                        <InputLabel>Danh mục</InputLabel>
                        <Select value={filterCategory} label="Danh mục" onChange={(e) => setFilterCategory(e.target.value as any)}>
                            <MenuItem value="all">Tất cả</MenuItem>
                            {categories.map(cat => <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>)}
                        </Select>
                    </FormControl>
                </Grid>
                <Grid size={2}>
                    <FormControl fullWidth size="small">
                        <InputLabel>Trạng thái</InputLabel>
                        <Select value={filterStatus} label="Trạng thái" onChange={(e) => setFilterStatus(e.target.value as any)}>
                            <MenuItem value="all">Tất cả</MenuItem>
                            <MenuItem value="published">Đã Xuất Bản</MenuItem>
                            <MenuItem value="draft">Bản Nháp</MenuItem>
                        </Select>
                    </FormControl>
                </Grid>
                <Grid size={2}>
                    <TextField
                        label="Phát hành đến ngày"
                        type="date"
                        size="small"
                        value={filterDateTo}
                        onChange={(e) => setFilterDateTo(e.target.value)}
                        InputLabelProps={{ shrink: true }}
                        fullWidth
                    />
                </Grid>
                <Grid size={1}>
                    <Button
                        variant="outlined"
                        color="primary"
                        onClick={() => {
                            setSearchText("");
                            setFilterArtist("all");
                            setFilterCategory("all");
                            setFilterStatus("all");
                            setFilterDateTo("");
                        }}
                        fullWidth
                        sx={{
                            height: "40px",
                        }}
                    >
                        Reset
                    </Button>
                </Grid>
            </Grid>

            <Box sx={{ height: 386, width: "100%" }}>
                <DataGrid
                    rows={filteredProducts}
                    columns={columns}
                    getRowId={(row) => row.id}
                    initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                    pageSizeOptions={[10, 25, 50]}
                    rowHeight={68}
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
                    }}
                />
            </Box>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
                <DialogTitle>Xác nhận xoá sản phẩm?</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Hành động này không thể hoàn tác. Bạn có chắc chắn muốn xoá vĩnh viễn sản phẩm này không?
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteConfirmOpen(false)}>Hủy</Button>
                    <Button onClick={handleDeleteConfirm} color="error" autoFocus disabled={!hasPermission}>
                        Xác Nhận Xóa
                    </Button>
                </DialogActions>
            </Dialog>

            <ProductFormModal
                open={isModalOpen}
                onClose={handleCloseModal}
                onSave={handleSaveProduct}
                productToEdit={editingProduct}
                artists={artists}
                categories={categories}
            />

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

