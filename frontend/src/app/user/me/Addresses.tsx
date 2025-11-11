"use client";

import { useEffect, useState } from "react";
import {
    Button,
    Typography,
    CircularProgress,
    IconButton,
    Snackbar,
    Alert,
    Chip,
    Stack,
    AlertTitle
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import Cookies from "js-cookie";

import {
    getAddresses,
    deleteAddress,
} from "../../../api/addresses";
import { Address } from "../../../types/Address";
import AddEditAddressModal from "./AddEditAddressModal";

export default function Addresses() {
    const token = Cookies.get("token");
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [loading, setLoading] = useState(true);
    const [hoveredId, setHoveredId] = useState<string | null>(null);

    const [openModal, setOpenModal] = useState(false);
    const [editingAddress, setEditingAddress] = useState<Address | null>(null);

    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "success" as "success" | "error",
    });
    const [confirmDelete, setConfirmDelete] = useState<{
        open: boolean;
        id: string | null;
    }>({ open: false, id: null });

    const fetchAddresses = async () => {
        if (!token) return;
        try {
            const data = await getAddresses(token);
            setAddresses(data);
        } catch (err) {
            setSnackbar({
                open: true,
                message: "Không thể tải danh sách địa chỉ.",
                severity: "error",
            });
            console.log("Lỗi lấy ds địa chỉ", err)
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAddresses();
    }, []);
    const handleOpenAdd = () => {
        setEditingAddress(null);
        setOpenModal(true);
    };
    const handleOpenEdit = (address: Address) => {
        setEditingAddress(address);
        setOpenModal(true);
    };

    const handleDelete = async (id: string) => {
        if (!token) return;

        try {
            await deleteAddress(id, token);
            await fetchAddresses();
            setSnackbar({
                open: true,
                message: "Đã xóa địa chỉ thành công.",
                severity: "success",
            });
        } catch (err) {
            setSnackbar({
                open: true,
                message: "Xóa địa chỉ thất bại.",
                severity: "error",
            });
        } finally {
            setConfirmDelete({ open: false, id: null });
        }
    };
    const handleSuccess = async () => {
        await fetchAddresses();
        setSnackbar({
            open: true,
            message: editingAddress ? "Cập nhật địa chỉ thành công." : "Thêm địa chỉ mới thành công.",
            severity: "success",
        });
    };

    const renderContent = () => {
        if (loading) {
            return (
                <div className="flex justify-center py-10">
                    <CircularProgress />
                </div>
            );
        }

        if (addresses.length === 0) {
            return (
                <Typography variant="body1" className="text-center text-gray-500 py-6">
                    Bạn chưa có địa chỉ nào.
                </Typography>
            );
        }

        return addresses.map((address) => (
            <div
                key={address._id}
                onMouseEnter={() => setHoveredId(address._id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`relative border rounded-xl p-4 transition-all duration-200 ${address.isDefault
                    ? "border-rose-300"
                    : "border-gray-200"
                    } ${hoveredId === address._id ? "shadow-md" : "shadow-none"
                    }`}
            >
                <div className="flex justify-between items-center min-h-[36px]">
                    <div className="flex gap-4">
                        <p className="font-bold text-base">{address.fullName}</p>
                        {address.isDefault && (
                            <Chip
                                label="Mặc định"
                                color="primary"
                                size="small"
                                sx={{

                                    backgroundColor: "#C26C85",
                                    color: "white",

                                }}
                            />
                        )}
                    </div>
                    {hoveredId === address._id && (
                        <div className="flex items-center gap-1">
                            <IconButton
                                size="small"
                                color="primary"
                                onClick={() => handleOpenEdit(address)}
                            >
                                <EditIcon fontSize="small" />
                            </IconButton>
                            <IconButton
                                size="small"
                                color="error"
                                onClick={() =>
                                    setConfirmDelete({ open: true, id: address._id })
                                }
                            >
                                <DeleteIcon fontSize="small" />
                            </IconButton>
                        </div>
                    )}

                </div>

                {/* 🔹 Thông tin chi tiết */}
                <div className="text-sm text-gray-800">
                    <div className="flex gap-1">
                        <p className="font-semibold">Số điện thoại:</p>{address.phone}
                    </div>
                    <div className="flex gap-1">
                        <p className="font-semibold whitespace-nowrap">Địa chỉ:</p>
                        <p className="flex-1 break-words">{address.street}, {address.ward}, {address.city}</p>
                    </div>

                </div>
            </div>
        ));
    };


    return (
        <div className="pt-2">
            <Typography variant="h5" component="h1" fontWeight="bold">
                Địa chỉ giao hàng
            </Typography>
            {/* Danh sách */}
            <div className="bg-white rounded-xl py-2 grid grid-cols-2 gap-4">
                {renderContent()}

                <Button
                    variant="outlined"
                    startIcon={<AddIcon />}
                    sx={{
                        backgroundColor: "white",
                        color: "#1F2937",
                        borderColor: "#E5E7EB",
                        borderRadius: "12px",
                        fontWeight: 600,
                        transition: "all 0.3s ease",
                        boxShadow: "0 0 0 rgba(0,0,0,0)",
                        "&:hover": {
                            color: "#C26C85",
                            boxShadow: "0px 4px 10px rgba(194, 108, 133, 0.3)",

                            backgroundColor: "white",
                            transform: "translateY(-2px)",
                        },
                    }}
                    onClick={handleOpenAdd}
                >
                    Thêm địa chỉ mới
                </Button>

            </div>

            <AddEditAddressModal
                open={openModal}
                onClose={() => setOpenModal(false)}
                onSuccess={handleSuccess}
                editingAddress={editingAddress}
            />

            {/* Snackbar thông báo */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={3000}
                onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
                anchorOrigin={{ vertical: "top", horizontal: "right" }}
                sx={{
                    mt: '60px',
                    mr: '12px'
                }}
            >
                <Alert
                    onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
                    severity={snackbar.severity}
                    sx={{ width: '100%' }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>

            <Snackbar
                open={confirmDelete.open}
                anchorOrigin={{ vertical: "top", horizontal: "center" }}
                onClose={() => setConfirmDelete({ open: false, id: null })}
            >
                <Alert
                    severity="warning"
                    sx={{
                        backgroundColor: "#fff",
                        boxShadow: "revert",
                        color: "#1F2937",
                    }}
                >
                    <AlertTitle>Bạn có chắc chắn muốn xóa địa chỉ này?</AlertTitle>
                    <Stack direction="row" spacing={1} justifyContent="flex-end" mt={2}>
                        <Button
                            size="small"
                            variant="outlined"
                            onClick={() => setConfirmDelete({ open: false, id: null })}
                            sx={{
                                borderRadius: "8px",
                                borderColor: "#1F2937",
                                color: "#1F2937",
                                "&:hover": { borderColor: "#C26C85" },
                            }}
                        >
                            Hủy
                        </Button>
                        <Button
                            size="small"
                            variant="contained"
                            onClick={() =>
                                confirmDelete.id && handleDelete(confirmDelete.id)
                            }
                            sx={{
                                borderRadius: "8px",
                                backgroundColor: "#C26C85",
                                "&:hover": { backgroundColor: "#fb7185" },
                            }}
                        >
                            Ok
                        </Button>
                    </Stack>
                </Alert>
            </Snackbar>
        </div>
    );
}
