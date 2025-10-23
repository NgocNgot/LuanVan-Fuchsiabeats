"use client";
import { useState, useEffect } from "react";
import Cookies from "js-cookie";

import { Address, AddressPayload } from "../../../types/Address";
import { createAddress, updateAddress } from "../../../api/addresses";
import provinceData from "../../../data/province.json";
import wardData from "../../../data/ward.json";

import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    FormControlLabel,
    Checkbox,
    Grid,
    MenuItem,
    Autocomplete
} from "@mui/material";


interface Props {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
    editingAddress?: Address | null;
}

export default function AddEditAddressModal({
    open,
    onClose,
    onSuccess,
    editingAddress,
}: Props) {
    const token = Cookies.get("token");
    const [formData, setFormData] = useState<AddressPayload>({
        fullName: "",
        phone: "",
        street: "",
        ward: "",
        city: "",
        isDefault: false,
    });

    const [saving, setSaving] = useState(false);
    const [phoneError, setPhoneError] = useState<string>("");

    const provinces = Object.values(provinceData);
    const selectedProvince = Object.values(provinceData).find(
        (p: any) => p.name_with_type === formData.city
    );
    const wards = Object.values(wardData).filter(
        (w: any) => w.parent_code === selectedProvince?.code
    );

    useEffect(() => {
        if (editingAddress) {
            setFormData({
                fullName: editingAddress.fullName,
                phone: editingAddress.phone,
                street: editingAddress.street,
                ward: editingAddress.ward,
                city: editingAddress.city,
                isDefault: editingAddress.isDefault,
            });
        } else {
            setFormData({
                fullName: "",
                phone: "",
                street: "",
                ward: "",
                city: "",
                isDefault: false,
            });
        }
        setPhoneError("");
    }, [editingAddress]);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
            ...(name === "city" ? { ward: "" } : {}),
        }));

        if (name === "phone") {
            const phoneRegex = /^0\d{9}$/;
            if (!phoneRegex.test(value)) {
                setPhoneError("Số điện thoại không hợp lệ");
            } else {
                setPhoneError("");
            }
        }
    };

    const handleSubmit = async () => {
        if (!token) return alert("Phiên đăng nhập hết hạn");

        if (!formData.fullName || !formData.phone || !formData.street || !formData.city || !formData.ward) {
            alert("Vui lòng điền đầy đủ thông tin địa chỉ.");
            return;
        }

        if (phoneError) {
            alert("Số điện thoại không hợp lệ.");
            return;
        }

        setSaving(true);
        try {
            if (editingAddress) {
                await updateAddress(editingAddress._id, formData, token);
            } else {
                await createAddress(formData, token);
            }
            onSuccess();
            onClose();
        } catch (err) {
            alert("Lưu địa chỉ thất bại.");
            console.log("Lỗi lưu địa chỉ: ", err);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
            <DialogTitle>
                {editingAddress ? "Cập nhật địa chỉ" : "Thêm địa chỉ mới"}
            </DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={3} sx={{ paddingTop: "16px", paddingBottom: "16px" }}>
                    <Grid size={{ xs: 12, md: 4 }}>
                        <TextField
                            label="Họ và tên"
                            name="fullName"
                            fullWidth
                            value={formData.fullName}
                            onChange={handleChange}
                            size="small"
                            InputProps={{ sx: { borderRadius: "8px" } }}
                            sx={{
                                "& .MuiOutlinedInput-root": {
                                    "&.Mui-focused fieldset": { borderColor: "#c26c85" },
                                },
                                "& .MuiInputLabel-root.Mui-focused": { color: "#c26c85" },
                            }}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, md: 4 }}>
                        <TextField
                            label="Số điện thoại"
                            name="phone"
                            fullWidth
                            value={formData.phone}
                            onChange={handleChange}
                            error={!!phoneError}
                            helperText={phoneError}
                            size="small"
                            InputProps={{ sx: { borderRadius: "8px" } }}
                            sx={{
                                "& .MuiOutlinedInput-root": {
                                    "&.Mui-focused fieldset": { borderColor: "#c26c85" },
                                },
                                "& .MuiInputLabel-root.Mui-focused": { color: "#c26c85" },
                            }}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, md: 4 }}>
                        <TextField
                            label="Đường / Số nhà"
                            name="street"
                            fullWidth
                            value={formData.street}
                            onChange={handleChange}
                            size="small"
                            InputProps={{ sx: { borderRadius: "8px" } }}
                            sx={{
                                "& .MuiOutlinedInput-root": {
                                    "&.Mui-focused fieldset": { borderColor: "#c26c85" },
                                },
                                "& .MuiInputLabel-root.Mui-focused": { color: "#c26c85" },
                            }}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, md: 4 }}>
                        <Autocomplete
                            options={provinces}
                            getOptionLabel={(option: any) => option.name_with_type}
                            value={
                                provinces.find((p: any) => p.name_with_type === formData.city) || null
                            }
                            onChange={(_, newValue) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    city: newValue ? newValue.name_with_type : "",
                                    ward: "",
                                }))
                            }
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Tỉnh/ Thành phố"
                                    size="small"
                                    fullWidth
                                    InputProps={{
                                        ...params.InputProps,
                                        sx: { borderRadius: "8px" },
                                    }}
                                    sx={{
                                        "& .MuiOutlinedInput-root": {
                                            "& fieldset": { borderColor: "#E5E7EB" },
                                            "&:hover fieldset": { borderColor: "#C26C85" },
                                            "&.Mui-focused fieldset": { borderColor: "#C26C85" },
                                        },
                                        "& .MuiInputLabel-root": { color: "#6B7280" },
                                        "& .MuiInputLabel-root.Mui-focused": { color: "#C26C85" },
                                    }}
                                />
                            )}
                            clearOnEscape
                        />
                    </Grid>

                    <Grid size={{ xs: 12, md: 4 }}>
                        <Autocomplete
                            options={wards}
                            getOptionLabel={(option: any) => option.name_with_type}
                            value={
                                wards.find((w: any) => w.name_with_type === formData.ward) || null
                            }
                            onChange={(_, newValue) =>
                                setFormData((prev) => ({
                                    ...prev,
                                    ward: newValue ? newValue.name_with_type : "",
                                }))
                            }
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Phường / Xã"
                                    size="small"
                                    fullWidth
                                    disabled={!formData.city}
                                    InputProps={{
                                        ...params.InputProps,
                                        sx: { borderRadius: "8px" },
                                    }}
                                    sx={{
                                        "& .MuiOutlinedInput-root": {
                                            "& fieldset": { borderColor: "#E5E7EB" },
                                            "&:hover fieldset": { borderColor: "#C26C85" },
                                            "&.Mui-focused fieldset": { borderColor: "#C26C85" },
                                        },
                                        "& .MuiInputLabel-root": { color: "#6B7280" },
                                        "& .MuiInputLabel-root.Mui-focused": { color: "#C26C85" },
                                    }}
                                />
                            )}
                            clearOnEscape
                        />
                    </Grid>

                    <Grid size={{ xs: 12, md: 4 }}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={formData.isDefault}
                                    onChange={(e) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            isDefault: e.target.checked,
                                        }))
                                    }
                                />
                            }
                            label="Địa chỉ mặc định"
                        />
                    </Grid>
                </Grid>
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose}>Hủy</Button>
                <Button
                    variant="contained"
                    sx={{ backgroundColor: "#C26C85" }}
                    onClick={handleSubmit}
                    disabled={saving}
                >
                    {saving ? "Đang lưu..." : "Lưu"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
