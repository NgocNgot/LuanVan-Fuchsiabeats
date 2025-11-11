// admin/artists/page.tsx

"use client";

import React, { useState, useEffect, useMemo } from "react";
import Cookies from "js-cookie";
import Image from "next/image"; // Needed for artist image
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
import { fetchArtists, deleteArtist, createArtist, updateArtist } from "@/api/artists"; // Use artist API
import { fetchProducts, updateProduct } from "@/api/products"; // Needed for unlink

// Types
import { Artist } from "@/types/Artist"; // Use Artist type
import { Product } from "@/types/Product";

// Components
import ArtistFormModal from "./ArtistFormModal"; // Use ArtistFormModal

export default function ArtistManagementPage() {
    // Data states
    const [artists, setArtists] = useState<Artist[]>([]); // State for artists
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Permission state
    const token = Cookies.get("token");
    const hasPermission = !!token; // Use the simple permission check

    // UI states
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [selectedArtistId, setSelectedArtistId] = useState<string | null>(null); // State for selected artist
    const [snackbar, setSnackbar] = useState<{ open: boolean, message: string, severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' });
    const [searchText, setSearchText] = useState("");

    // Modal states
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [editingArtist, setEditingArtist] = useState<Artist | null>(null); // State for editing artist
    const [viewingArtist, setViewingArtist] = useState<Artist | null>(null); // State for viewing artist

    // Fetch initial data
    const loadInitialData = async () => {
        try {
            setIsLoading(true);
            setError(null);
            // Fetch artists and products
            const [artistsData, productsData] = await Promise.all([
                fetchArtists(),
                fetchProducts()
            ]);
            setArtists(artistsData);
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
        setSelectedArtistId(id);
        setDeleteConfirmOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!selectedArtistId || !token) {
            setSnackbar({ open: true, message: "Yêu cầu xác thực. Vui lòng đăng nhập lại.", severity: 'error' });
            return;
        }
        try {
            await deleteArtist(selectedArtistId, token); // Use deleteArtist
            setArtists(artists.filter((a) => a.id !== selectedArtistId)); // Update artists state
            setSnackbar({ open: true, message: "Xóa nghệ sĩ thành công!", severity: 'success' });
        } catch (err: any) {
            setSnackbar({ open: true, message: err.message || "Xóa nghệ sĩ thất bại.", severity: 'error' });
        } finally {
            setDeleteConfirmOpen(false);
            setSelectedArtistId(null);
        }
    };

    const handleAddNewClick = () => {
        setEditingArtist(null);
        setIsFormModalOpen(true);
    };

    const handleEditClick = (artist: Artist) => {
        setEditingArtist(artist);
        setIsFormModalOpen(true);
    };

    const handleViewClick = (artist: Artist) => {
        setViewingArtist(artist);
        setIsDetailModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsFormModalOpen(false);
        setIsDetailModalOpen(false);
        setEditingArtist(null);
        setViewingArtist(null);
    };

    const handleSaveArtist = async (formData: Partial<Artist>) => { // Save Artist
        if (!token) {
            setSnackbar({ open: true, message: "Hết hạn phiên. Vui lòng đăng nhập lại.", severity: 'error' });
            return;
        }

        try {
            if (editingArtist) {
                await updateArtist(editingArtist.id, formData, token); // Use updateArtist
                setSnackbar({ open: true, message: "Cập nhật nghệ sĩ thành công!", severity: 'success' });
            } else {
                await createArtist(formData, token); // Use createArtist
                setSnackbar({ open: true, message: "Thêm nghệ sĩ thành công!", severity: 'success' });
            }
            loadInitialData();
            handleCloseModal();
        } catch (err: any) {
            setSnackbar({ open: true, message: err.message || "Lưu thất bại.", severity: 'error' });
        }
    };

    const handleUnlinkProductClick = async (productId: string) => { // Unlink artist from product
        if (!token) {
            setSnackbar({ open: true, message: "Bạn không có quyền cập nhật sản phẩm.", severity: 'error' });
            return;
        }
        try {
            await updateProduct(productId, { artist: null } as any, token); // Set artist to null
            setProducts(prevProducts =>
                prevProducts.map(p =>
                    p.id === productId ? { ...p, artist: null } : p // Update local state
                )
            );
            setSnackbar({ open: true, message: "Đã gỡ sản phẩm khỏi nghệ sĩ.", severity: 'success' });
        } catch (err: any) {
            setSnackbar({ open: true, message: err.message || "Gỡ thất bại.", severity: 'error' });
        }
    };

    // Filter artists
    const filteredArtists = useMemo(() => {
        return artists.filter((artist) => {
            const nameMatch = artist.name.toLowerCase().includes(searchText.toLowerCase());
            const slugMatch = artist.slug.toLowerCase().includes(searchText.toLowerCase());
            return nameMatch || slugMatch;
        });
    }, [artists, searchText]);

    // Columns cho DataGrid
    const columns: GridColDef[] = [
        {
            field: "image",
            headerName: "Ảnh",
            width: 80,
            sortable: false,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params: GridRenderCellParams) => (
                <Image
                    src={params.value || "https://placehold.co/100x100/EEE/31343C?text=N/A"}
                    alt={params.row.name}
                    width={50}
                    height={50}
                    style={{ borderRadius: '4px', objectFit: 'cover' }} // Circular image
                />
            ),
        },
        {
            field: "name",
            headerName: "Tên Nghệ Sĩ",
            flex: 1,
            minWidth: 200,
            headerAlign: "left",
            align: "left",

        },
        {
            field: "slug",
            headerName: "Slug",
            flex: 1,
            minWidth: 150,
            headerAlign: "left",
            align: "left",
        },
        {
            field: "productCount",
            headerName: "Số lượng sản phẩm",
            width: 200,
            headerAlign: 'center',
            align: 'center',
            sortable: false,
            renderCell: (params: GridRenderCellParams) => {
                const count = products.filter(p => p.artist?.id === params.row.id || p.artist === params.row.id).length;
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
            minWidth: 180,
            sortable: false,
            align: "center",
            headerAlign: "center",
            renderCell: (params: GridRenderCellParams) => (
                <Box>
                    <Tooltip title="Xem sản phẩm">
                        <IconButton onClick={() => handleViewClick(params.row as Artist)}>
                            <Visibility fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Chỉnh sửa">
                        <IconButton onClick={() => handleEditClick(params.row as Artist)} disabled={!hasPermission}>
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

    // Filter products for the "View" modal
    const associatedProducts = products.filter(p => p.artist?.id === viewingArtist?.id || p.artist === viewingArtist?.id);

    return (
        <div>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                <Typography variant="h5" component="h1" fontWeight="bold">
                    QUẢN LÝ NGHỆ SĨ
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<AddCircleOutline />}
                    onClick={handleAddNewClick}
                    disabled={!hasPermission}
                >
                    Thêm Nghệ Sĩ
                </Button>
            </Box>

            {/* Toolbar */}
            <Box sx={{ mb: 2 }}>
                <TextField
                    label="Tìm kiếm nghệ sĩ (tên, slug)..."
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
                    rows={filteredArtists}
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
                        '& .MuiDataGrid-cell': { display: 'flex', alignItems: 'center' },
                        '& .MuiDataGrid-cell:not(.MuiDataGrid-cell--textLeft)': { justifyContent: 'center' },
                    }}
                />
            </Box>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
                <DialogTitle>Xác nhận xoá nghệ sĩ?</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Hành động này không thể hoàn tác. Bạn có chắc chắn muốn xoá?
                        <br />
                        (Lưu ý: Sẽ thất bại nếu vẫn còn sản phẩm thuộc nghệ sĩ này).
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteConfirmOpen(false)}>Hủy</Button>
                    <Button onClick={handleDeleteConfirm} color="error" autoFocus disabled={!hasPermission}>
                        Xác Nhận Xóa
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Artist Form Modal */}
            <ArtistFormModal
                open={isFormModalOpen}
                onClose={handleCloseModal}
                onSave={handleSaveArtist}
                artistToEdit={editingArtist}
            />

            {/* View Details Modal */}
            <Dialog open={isDetailModalOpen} onClose={handleCloseModal} fullWidth maxWidth="sm">
                <DialogTitle>Sản phẩm của: {viewingArtist?.name}</DialogTitle>
                <DialogContent>
                    {associatedProducts.length > 0 ? (
                        <List>
                            {associatedProducts.map(product => (
                                <ListItem key={product.id} divider>
                                    <ListItemText primary={product.name} />
                                    <ListItemSecondaryAction>
                                        <Tooltip title="Gỡ sản phẩm khỏi nghệ sĩ này">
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
                        <Typography sx={{ mt: 2 }}>Không có sản phẩm nào thuộc nghệ sĩ này.</Typography>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseModal}>Đóng</Button>
                </DialogActions>
            </Dialog>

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