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
    Grid
} from "@mui/material";
import { Category } from "@/types/Category";

interface CategoryFormModalProps {
    open: boolean;
    onClose: () => void;
    onSave: (formData: Partial<Category>) => Promise<void>;
    categoryToEdit: Category | null;
}

const CategoryFormModal: React.FC<CategoryFormModalProps> = ({
    open,
    onClose,
    onSave,
    categoryToEdit,
}) => {
    const [name, setName] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (categoryToEdit) {
            setName(categoryToEdit.name);
        } else {
            setName("");
        }
    }, [categoryToEdit, open]);

    const handleSubmit = async () => {
        setIsSaving(true);
        try {
            await onSave({ name });
        } catch (error) {
            console.error("Lỗi khi lưu:", error);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>
                {categoryToEdit ? "Chỉnh Sửa Danh Mục" : "Thêm Danh Mục Mới"}
            </DialogTitle>
            <DialogContent sx={{ p: 3 }}>
                <Grid size={12} sx={{ pt: 2 }}>
                    <TextField
                        name="name"
                        label="Tên Danh Mục"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        fullWidth
                        required
                        autoFocus
                        size="small"
                    />
                </Grid>

            </DialogContent>
            <DialogActions sx={{ p: 2 }}>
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

export default CategoryFormModal;