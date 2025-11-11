"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    CircularProgress,
    Box,
    Grid,
} from "@mui/material";
import { Slider } from "@/types/Slider";
import { uploadImages } from "@/api/uploads";

interface FormData {
    title: string;
    slug: string;
    description: string;
    image: string;
}

interface SliderFormModalProps {
    open: boolean;
    onClose: () => void;
    onSave: (formData: Partial<Slider>) => Promise<void>;
    sliderToEdit: Slider | null;
}

const initialFormData: FormData = {
    title: "",
    slug: "",
    description: "",
    image: "",
};

const SliderFormModal: React.FC<SliderFormModalProps> = ({
    open,
    onClose,
    onSave,
    sliderToEdit,
}) => {
    const [formData, setFormData] = useState<FormData>(initialFormData);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    useEffect(() => {
        if (sliderToEdit) {
            setFormData({
                title: sliderToEdit.title || "",
                slug: sliderToEdit.slug || "",
                description: sliderToEdit.description || "",
                image: sliderToEdit.image || "",
            });
        } else {
            setFormData(initialFormData);
        }
    }, [sliderToEdit, open]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        try {
            const uploadedUrls = await uploadImages([file]);
            if (uploadedUrls.length > 0) {
                setFormData((prev) => ({
                    ...prev,
                    image: uploadedUrls[0],
                }));
            }
        } catch (error) {
            console.error("Image upload failed:", error);
        } finally {
            setIsUploading(false);
        }
    };

    const handleSubmit = async () => {
        setIsSaving(true);
        try {
            await onSave(formData);
        } catch (error) {
            console.error("Lỗi khi lưu:", error);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>
                {sliderToEdit ? "Chỉnh Sửa Slider" : "Thêm Slider Mới"}
            </DialogTitle>
            <DialogContent sx={{ pt: "16px !important" }}>
                <Grid container spacing={2}>
                    <Grid size={12}>
                        <TextField
                            name="title"
                            label="Tiêu Đề"
                            value={formData.title}
                            onChange={handleChange}
                            fullWidth
                            required
                            autoFocus
                            size="small"
                        />
                    </Grid>
                    <Grid size={12}>
                        <TextField
                            name="slug"
                            label="Slug (URL)"
                            value={formData.slug}
                            onChange={handleChange}
                            fullWidth
                            placeholder="Để trống sẽ tự tạo"
                            size="small"
                        />
                    </Grid>
                    <Grid size={12}>
                        <TextField
                            name="description"
                            label="Mô Tả"
                            value={formData.description}
                            onChange={handleChange}
                            fullWidth
                            size="small"
                            multiline
                            rows={3}
                        />
                    </Grid>
                    <Grid size={12}>
                        <TextField
                            name="image"
                            label="Link Ảnh (Desktop)"
                            value={formData.image}
                            onChange={handleChange}
                            fullWidth
                            size="small"
                            placeholder="Nhập URL hoặc tải ảnh lên"
                        />
                    </Grid>
                    <Grid size={12} container alignItems="center" spacing={2}>
                        <Grid size={3} sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                            {formData.image ? (
                                <Image
                                    src={formData.image}
                                    alt="Slider Image"
                                    width={120}
                                    height={80}
                                    style={{ borderRadius: '8px', objectFit: 'cover' }}
                                />
                            ) : (
                                <Box sx={{ width: 120, height: 80, bgcolor: 'grey.200', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    Ảnh
                                </Box>
                            )}
                        </Grid>
                        <Grid size={9}>
                            <Button
                                variant="outlined"
                                component="label"
                                disabled={isUploading}
                                startIcon={isUploading ? <CircularProgress size={20} /> : null}
                            >
                                {isUploading ? "Đang tải..." : "Tải Ảnh Lên"}
                                <input
                                    type="file"
                                    hidden
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                />
                            </Button>
                        </Grid>
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions sx={{ p: 3, pt: 2 }}>
                <Button onClick={onClose} color="inherit">
                    Hủy
                </Button>
                <Button onClick={handleSubmit} variant="contained" disabled={isSaving || isUploading}>
                    {isSaving ? <CircularProgress size={24} /> : "Lưu"}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default SliderFormModal;