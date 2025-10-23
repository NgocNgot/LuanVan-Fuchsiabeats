// admin/artists/ArtistFormModal.tsx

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
    Grid, // Use Grid for layout
} from "@mui/material";
import { Artist } from "@/types/Artist";
import { uploadImages } from "@/api/uploads"; // Import upload function

interface FormData {
    name: string;
    slug: string;
    image: string;
}

interface ArtistFormModalProps {
    open: boolean;
    onClose: () => void;
    onSave: (formData: Partial<Artist>) => Promise<void>;
    artistToEdit: Artist | null;
}

const initialFormData: FormData = {
    name: "",
    slug: "",
    image: "",
};

const ArtistFormModal: React.FC<ArtistFormModalProps> = ({
    open,
    onClose,
    onSave,
    artistToEdit,
}) => {
    const [formData, setFormData] = useState<FormData>(initialFormData);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    useEffect(() => {
        if (artistToEdit) {
            setFormData({
                name: artistToEdit.name || "",
                slug: artistToEdit.slug || "",
                image: artistToEdit.image || "",
            });
        } else {
            setFormData(initialFormData);
        }
    }, [artistToEdit, open]);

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
            const uploadedUrls = await uploadImages([file]); // Use your existing upload function
            if (uploadedUrls.length > 0) {
                setFormData((prev) => ({
                    ...prev,
                    image: uploadedUrls[0], // Assuming single image upload
                }));
            }
        } catch (error) {
            console.error("Image upload failed:", error);
            // Optionally show an error message
        } finally {
            setIsUploading(false);
        }
    };


    const handleSubmit = async () => {
        setIsSaving(true);
        try {
            await onSave(formData); // Send the entire formData
        } catch (error) {
            console.error("Lỗi khi lưu:", error);
            // Error handled by parent component's snackbar
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>
                {artistToEdit ? "Chỉnh Sửa Nghệ Sĩ" : "Thêm Nghệ Sĩ Mới"}
            </DialogTitle>
            <DialogContent sx={{ pt: "16px !important" }}>
                <Grid container spacing={2}>
                    <Grid size={12}>
                        <TextField
                            name="name"
                            label="Tên Nghệ Sĩ"
                            value={formData.name}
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
                            name="image"
                            label="Link Ảnh Đại Diện"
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
                                    alt="Artist Image"
                                    width={80}
                                    height={80}
                                    style={{ borderRadius: '8px', objectFit: 'cover' }}
                                />
                            ) : (
                                <Box sx={{ width: 80, height: 80, bgcolor: 'grey.200', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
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

export default ArtistFormModal;