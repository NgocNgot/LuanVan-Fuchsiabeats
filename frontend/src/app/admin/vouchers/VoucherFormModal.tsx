"use client";

import React, { useState, useEffect } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    CircularProgress,
    Grid,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Switch,
    FormControlLabel,
} from "@mui/material";
import { Voucher } from "@/types/Voucher";

const formatDateForInput = (date: Date | string | undefined): string => {
    if (!date) return "";
    try {
        const d = new Date(date);
        if (isNaN(d.getTime())) return "";
        const year = d.getFullYear();
        const month = (d.getMonth() + 1).toString().padStart(2, '0');
        const day = d.getDate().toString().padStart(2, '0');
        return `${year}-${month}-${day}`;
    } catch (e) {
        return "";
    }
};


interface VoucherFormModalProps {
    open: boolean;
    onClose: () => void;
    onSave: (formData: Partial<Voucher>) => Promise<void>;
    voucherToEdit: Voucher | null;
}

const VoucherFormModal: React.FC<VoucherFormModalProps> = ({
    open,
    onClose,
    onSave,
    voucherToEdit,
}) => {
    const [formData, setFormData] = useState<Partial<Voucher>>({});
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (voucherToEdit) {
            setFormData({
                ...voucherToEdit,
                startDate: formatDateForInput(voucherToEdit.startDate),
                endDate: formatDateForInput(voucherToEdit.endDate),
            });
        } else {
            setFormData({
                discountType: "PERCENT",
                isActive: true,
                usageLimit: 1,
                minOrderAmount: 0,
            });
        }
    }, [voucherToEdit, open]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | { name?: string; value: unknown }>) => {
        const target = e.target as HTMLInputElement; // Type assertion
        const { name, value, type, checked } = target;

        setFormData((prev) => ({
            ...prev,
            [name as string]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleSelectChange = (e: any) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
            // Reset maxDiscountAmount if switching to FIXED
            ...(name === 'discountType' && value === 'FIXED' && { maxDiscountAmount: undefined }),
        }));
    };


    const handleSubmit = async () => {
        setIsSaving(true);
        try {
            // Convert date strings back to Date objects or keep as strings for backend
            const dataToSave = {
                ...formData,
                discountValue: Number(formData.discountValue) || 0,
                maxDiscountAmount: formData.discountType === 'PERCENT' ? (Number(formData.maxDiscountAmount) || null) : null,
                minOrderAmount: Number(formData.minOrderAmount) || 0,
                usageLimit: Number(formData.usageLimit) || 1,
                // Dates can often be sent as ISO strings or YYYY-MM-DD strings
                // Depending on how your backend handles them. Keep as string here.
                // startDate: formData.startDate ? new Date(formData.startDate) : undefined,
                // endDate: formData.endDate ? new Date(formData.endDate) : undefined,
            };
            await onSave(dataToSave);
        } catch (error) {
            console.error("Lỗi khi lưu:", error);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
            <DialogTitle>
                {voucherToEdit ? "Chỉnh Sửa Voucher" : "Thêm Voucher Mới"}
            </DialogTitle>
            <DialogContent sx={{ pt: "16px !important" }}>
                <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 4 }}>
                        <TextField
                            name="voucherCode"
                            label="Mã Voucher"
                            value={formData.voucherCode || ""}
                            onChange={handleChange}
                            fullWidth
                            required
                            autoFocus
                            size="small"
                            InputProps={{
                                inputProps: { style: { textTransform: "uppercase" } },
                            }}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                        <TextField
                            name="startDate"
                            label="Ngày bắt đầu"
                            type="date"
                            value={formData.startDate || ""}
                            onChange={handleChange}
                            InputLabelProps={{ shrink: true }}
                            fullWidth
                            required
                            size="small"
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                        <TextField
                            name="endDate"
                            label="Ngày kết thúc"
                            type="date"
                            value={formData.endDate || ""}
                            onChange={handleChange}
                            InputLabelProps={{ shrink: true }}
                            fullWidth
                            required
                            size="small"
                        />
                    </Grid>
                    <Grid size={12}>
                        <TextField
                            name="description"
                            label="Mô tả"
                            value={formData.description || ""}
                            onChange={handleChange}
                            fullWidth
                            required
                            size="small"
                            multiline
                            rows={2}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                        <FormControl fullWidth size="small" required>
                            <InputLabel>Loại Giảm Giá</InputLabel>
                            <Select
                                name="discountType"
                                value={formData.discountType || "PERCENT"}
                                label="Loại Giảm Giá"
                                onChange={handleSelectChange}
                            >
                                <MenuItem value="PERCENT">Phần trăm (%)</MenuItem>
                                <MenuItem value="FIXED">Số tiền cố định (VND)</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                        <TextField
                            name="discountValue"
                            label={formData.discountType === 'PERCENT' ? "Giá trị (%)" : "Số tiền giảm (VND)"}
                            type="number"
                            value={formData.discountValue || ""}
                            onChange={handleChange}
                            fullWidth
                            required
                            size="small"
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                        <TextField
                            name="maxDiscountAmount"
                            label="Giảm tối đa (VND)"
                            type="number"
                            value={formData.maxDiscountAmount || ""}
                            onChange={handleChange}
                            fullWidth
                            size="small"
                            disabled={formData.discountType !== 'PERCENT'}
                            placeholder={formData.discountType !== 'PERCENT' ? "Chỉ áp dụng cho loại Phần trăm" : "Để trống nếu không giới hạn"}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                        <TextField
                            name="minOrderAmount"
                            label="Đơn tối thiểu (VND)"
                            type="number"
                            value={formData.minOrderAmount || ""}
                            onChange={handleChange}
                            fullWidth
                            size="small"
                            placeholder="Để 0 nếu không yêu cầu"
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                        <TextField
                            name="usageLimit"
                            label="Giới hạn sử dụng"
                            type="number"
                            value={formData.usageLimit || ""}
                            onChange={handleChange}
                            fullWidth
                            required
                            size="small"
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={formData.isActive ?? true}
                                    onChange={handleChange}
                                    name="isActive"
                                />
                            }
                            label="Kích hoạt"
                            sx={{ pt: 1 }}
                        />
                    </Grid>

                </Grid>
            </DialogContent>
            <DialogActions sx={{ p: 3, pt: 2 }}>
                <Button onClick={onClose} color="inherit">
                    Hủy
                </Button>
                <Button onClick={handleSubmit} variant="contained" disabled={isSaving}>
                    {isSaving ? <CircularProgress size={24} /> : "Lưu"}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default VoucherFormModal;