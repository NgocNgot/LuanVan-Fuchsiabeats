"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Grid,
    CircularProgress,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Autocomplete,
    Box,
    Switch,
    FormControlLabel,
    Typography,
    Divider
} from "@mui/material";
import { Product } from "@/types/Product";
import { Artist } from "@/types/Artist";
import { Category } from "@/types/Category";
import { uploadImages } from "@/api/uploads";

interface FormData {
    name: string;
    slug: string;
    description: string;
    price: number;
    stock: number;
    releaseDate: string;
    artist: string;
    category: string;
    published: boolean;
    status: string;
    images: string;
    format: string;
    version: number;
    material: string;
    trackList: string;
    components: string;
    spotifyEmbed: string;
    youtubeVideo: string;
}

interface ProductFormModalProps {
    open: boolean;
    onClose: () => void;
    onSave: (formData: Partial<Product>) => Promise<void>;
    productToEdit: Product | null;
    artists: Artist[];
    categories: Category[];
}

const initialFormData: FormData = {
    name: "",
    slug: "",
    description: "",
    price: 0,
    stock: 0,
    releaseDate: "",
    artist: "",
    category: "",
    published: false,
    status: "in_stock",
    images: "",
    format: "",
    material: "",
    version: 1,
    trackList: "",
    components: "",
    spotifyEmbed: "",
    youtubeVideo: "",
};

const ProductFormModal: React.FC<ProductFormModalProps> = ({
    open,
    onClose,
    onSave,
    productToEdit,
    artists,
    categories,
}) => {
    const [formData, setFormData] = useState<FormData>(initialFormData);
    const [isSaving, setIsSaving] = useState(false);
    const selectedCategoryName = useMemo(() => {
        return categories.find(cat => cat.id === formData.category)?.name.toLowerCase() || "";
    }, [formData.category, categories]);

    useEffect(() => {
        if (productToEdit) {
            setFormData({
                name: productToEdit.name,
                slug: productToEdit.slug || "",
                description: productToEdit.description || "",
                price: productToEdit.price || 0,
                stock: productToEdit.stock || 0,
                releaseDate: productToEdit.releaseDate
                    ? new Date(productToEdit.releaseDate).toISOString().split('T')[0]
                    : "",
                artist: productToEdit.artist?.id || "",
                category: productToEdit.category?.id || "",
                published: productToEdit.published || false,
                status: productToEdit.status || "in_stock",
                images: productToEdit.images?.map(img => img.url).join(', \n') || "",
                format: productToEdit.detail?.format || "",
                material: productToEdit.detail?.material || "",
                version: productToEdit.detail?.version || 1,
                trackList: productToEdit.detail?.trackList?.join('\n') || "",
                components: productToEdit.detail?.components?.join(', \n') || "",
                spotifyEmbed: productToEdit.detail?.spotifyEmbed || "",
                youtubeVideo: productToEdit.detail?.youtubeVideo || "",
            });
        } else {
            setFormData(initialFormData);
        }
    }, [productToEdit, open]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | { name?: string; value: unknown }>) => {
        const { name, value, type } = e.target as HTMLInputElement;

        if (type === 'checkbox') {
            setFormData((prev) => ({
                ...prev,
                [name as string]: (e.target as HTMLInputElement).checked,
            }));
        } else if (type === 'number') {
            setFormData((prev) => ({
                ...prev,
                [name as string]: value === '' ? 0 : parseFloat(value),
            }));
        } else {
            setFormData((prev) => ({
                ...prev,
                [name as string]: value,
            }));
        }
    };

    const handleArtistChange = (_: any, newValue: Artist | null) => {
        setFormData((prev) => ({
            ...prev,
            artist: newValue ? newValue.id : "",
        }));
    };

    const handleCategoryChange = (e: any) => {
        setFormData((prev) => ({
            ...prev,
            category: e.target.value,
        }));
    }

    const handleUploadImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        const uploadedUrls = await uploadImages(Array.from(files));

        if (uploadedUrls.length > 0) {
            setFormData((prev) => ({
                ...prev,
                images: prev.images
                    ? prev.images + ",\n" + uploadedUrls.join(",\n")
                    : uploadedUrls.join(",\n"),
            }));
        }
    };
    const handleUploadComponents = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        const uploadedUrls = await uploadImages(Array.from(files));

        if (uploadedUrls.length > 0) {
            setFormData((prev) => ({
                ...prev,
                components: prev.components
                    ? prev.components + ",\n" + uploadedUrls.join(",\n")
                    : uploadedUrls.join(",\n"),
            }));
        }
    };

    const handleSubmit = async () => {
        setIsSaving(true);

        const detailData: any = {
            format: formData.format,
            version: Number(formData.version),
            components: formData.components
                .split(/,|\n/)
                .map(url => url.trim())
                .filter(url => url),
        };

        if (selectedCategoryName.includes('album')) {
            detailData.trackList = formData.trackList
                .split('\n')
                .map(track => track.trim())
                .filter(track => track);
            detailData.spotifyEmbed = formData.spotifyEmbed;
            detailData.youtubeVideo = formData.youtubeVideo;
        }

        if (selectedCategoryName.includes('accessory')) {
            detailData.material = formData.material;
        }

        const dataToSave: Partial<Product> = {
            name: formData.name,
            slug: formData.slug,
            description: formData.description,
            price: Number(formData.price),
            stock: Number(formData.stock),
            releaseDate: formData.releaseDate ? new Date(formData.releaseDate) : undefined,
            artist: formData.artist || undefined,
            category: formData.category || undefined,
            published: formData.published,
            status: formData.status,
            images: formData.images
                .split(/,|\n/)
                .map(url => url.trim())
                .filter(url => url),
            detail: detailData,
        };

        try {
            await onSave(dataToSave);
        } catch (error) {
            console.error("Lỗi khi lưu:", error);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
            <DialogTitle>
                {productToEdit ? "Chỉnh Sửa Sản Phẩm" : "Thêm Sản Phẩm Mới"}
            </DialogTitle>
            <DialogContent>
                <Grid container spacing={2} sx={{ pt: 2 }}>
                    {/* Thông tin cơ bản */}
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                            name="name"
                            label="Tên Sản Phẩm"
                            value={formData.name}
                            onChange={handleChange}
                            fullWidth
                            required
                            size="small"
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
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
                    <Grid size={{ xs: 12, sm: 3 }}>
                        <FormControl fullWidth size="small">
                            <InputLabel>Danh mục</InputLabel>
                            <Select
                                name="category"
                                value={formData.category}
                                label="Danh mục"
                                onChange={handleCategoryChange}
                            >
                                <MenuItem value=""><em>Không chọn</em></MenuItem>
                                {categories.map((cat) => (
                                    <MenuItem key={cat.id} value={cat.id}>
                                        {cat.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid container size={12} spacing={2}>
                        <Grid size={{ xs: 12, sm: 6 }} container spacing={2}>
                            <Grid size={12}>
                                <TextField
                                    name="description"
                                    label="Mô Tả"
                                    value={formData.description}
                                    onChange={handleChange}
                                    fullWidth
                                    multiline
                                    rows={4}
                                    size="small"
                                />
                            </Grid>
                            <Grid size={12} container spacing={2}>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <Autocomplete
                                        options={artists}
                                        getOptionLabel={(option) => option.name}
                                        value={artists.find((a) => a.id === formData.artist) || null}
                                        onChange={handleArtistChange}
                                        size="small"
                                        renderInput={(params) => (
                                            <TextField {...params} label="Nghệ sĩ" fullWidth />
                                        )}
                                    />
                                </Grid>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <TextField
                                        name="releaseDate"
                                        label="Ngày phát hành"
                                        type="date"
                                        value={formData.releaseDate}
                                        onChange={handleChange}
                                        InputLabelProps={{ shrink: true }}
                                        fullWidth
                                        size="small"
                                    />
                                </Grid>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <TextField
                                        name="price"
                                        label="Giá"
                                        type="number"
                                        value={formData.price}
                                        onChange={handleChange}
                                        fullWidth
                                        size="small"
                                    />
                                </Grid>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <TextField
                                        name="stock"
                                        label="Tồn Kho"
                                        type="number"
                                        value={formData.stock}
                                        onChange={handleChange}
                                        fullWidth
                                        size="small"
                                    />
                                </Grid>
                            </Grid>
                        </Grid>

                        {/* Hình ảnh */}
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                name="images"
                                label="Link Hình Ảnh"
                                value={formData.images}
                                onChange={handleChange}
                                fullWidth
                                multiline
                                rows={4}
                                placeholder="Nhập các URL, cách nhau bằng (,) hoặc xuống dòng."
                                size="small"
                            />
                            <Grid container justifyContent="space-between" alignItems="end">
                                {/* Hiển thị ảnh xem trước */}
                                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 2 }}>
                                    {formData.images
                                        .split(/,|\n/)
                                        .map((url) => url.trim())
                                        .filter((url) => url)
                                        .map((url, idx) => (
                                            <Box
                                                key={idx}
                                                sx={{
                                                    position: "relative",
                                                    width: 100,
                                                    height: 100,
                                                    borderRadius: 1,
                                                    overflow: "hidden",
                                                    border: "1px solid #ddd",
                                                }}
                                            >
                                                <Image
                                                    src={url}
                                                    alt={`uploaded-${idx}`}
                                                    fill
                                                    style={{
                                                        objectFit: "cover",
                                                        borderRadius: "4px",
                                                    }}
                                                />
                                            </Box>
                                        ))}
                                </Box>
                                <Button
                                    variant="outlined"
                                    component="label"
                                    sx={{ mt: 2 }}
                                >
                                    Tải ảnh lên
                                    <input
                                        type="file"
                                        hidden
                                        multiple
                                        accept="image/*"
                                        onChange={handleUploadImages}
                                    />
                                </Button>
                            </Grid>
                        </Grid>
                    </Grid>

                    {/* Divider */}
                    <Grid size={12}>
                        <Divider sx={{ my: 2 }}>
                            <Typography variant="overline">Chi Tiết Album</Typography>
                        </Divider>
                    </Grid>

                    {/* Các trường Detail */}
                    <Grid size={{ xs: 12, sm: 3 }}>
                        <TextField
                            name="format"
                            label="Định dạng (vd: Đĩa CD, Đĩa Than)"
                            value={formData.format}
                            onChange={handleChange}
                            fullWidth
                            size="small"
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
                        <TextField
                            name="version"
                            label="Phiên bản (Version)"
                            type="number"
                            value={formData.version}
                            onChange={handleChange}
                            fullWidth
                            size="small"
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
                        <FormControl fullWidth size="small">
                            <InputLabel>Trạng thái</InputLabel>
                            <Select
                                name="status"
                                value={formData.status}
                                label="Trạng thái"
                                onChange={handleChange}
                            >
                                <MenuItem value="in_stock">Còn hàng</MenuItem>
                                <MenuItem value="out_of_stock">Hết hàng</MenuItem>
                                <MenuItem value="pre_order">Đặt trước</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={formData.published}
                                    onChange={handleChange}
                                    name="published"
                                    size="small"
                                />
                            }
                            label="Hiển thị sản phẩm"
                        />
                    </Grid>
                    {selectedCategoryName.includes('album') && (
                        <Grid size={{ xs: 12, sm: 6 }} container spacing={2}>
                            <Grid size={12}>
                                <TextField
                                    name="trackList"
                                    label="Danh sách bài hát (Track List)"
                                    value={formData.trackList}
                                    onChange={handleChange}
                                    fullWidth
                                    multiline
                                    rows={4}
                                    placeholder="Nhập mỗi bài hát trên một dòng."
                                    size="small"
                                />
                            </Grid>
                            <Grid size={12}>
                                <TextField
                                    name="spotifyEmbed"
                                    label="Link Spotify Embed"
                                    value={formData.spotifyEmbed}
                                    onChange={handleChange}
                                    fullWidth
                                    size="small"
                                />
                            </Grid>
                            <Grid size={12}>
                                <TextField
                                    name="youtubeVideo"
                                    label="Link Youtube Embed"
                                    value={formData.youtubeVideo}
                                    onChange={handleChange}
                                    fullWidth
                                    size="small"
                                />
                            </Grid>
                        </Grid>
                    )}
                    {selectedCategoryName.includes('accessory') && (
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                name="material"
                                label="Chất liệu (vd: ABS Plastic)"
                                value={formData.material}
                                onChange={handleChange}
                                fullWidth
                                size="small"
                            />
                        </Grid>
                    )}


                    {/* Hình ảnh Components */}
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                            name="components"
                            label="Link Hình Ảnh Components"
                            value={formData.components}
                            onChange={handleChange}
                            fullWidth
                            multiline
                            rows={4}
                            placeholder="Nhập các URL, cách nhau bằng (,) hoặc xuống dòng."
                            size="small"
                        />
                        <Grid container justifyContent="space-between" alignItems="end">
                            {/* Hiển thị ảnh xem trước */}
                            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 2 }}>
                                {formData.components
                                    ?.split(/,|\n/)
                                    .map((url) => url.trim())
                                    .filter((url) => url)
                                    .map((url, idx) => (
                                        <Box
                                            key={idx}
                                            sx={{
                                                position: "relative",
                                                width: 100,
                                                height: 100,
                                                borderRadius: 1,
                                                overflow: "hidden",
                                                border: "1px solid #ddd",
                                            }}
                                        >
                                            <Image
                                                src={url}
                                                alt={`component-${idx}`}
                                                fill
                                                style={{
                                                    objectFit: "cover",
                                                    borderRadius: "4px",
                                                }}
                                            />
                                        </Box>
                                    ))}
                            </Box>
                            <Button
                                variant="outlined"
                                component="label"
                                sx={{ mt: 2 }}
                            >
                                Tải ảnh lên
                                <input
                                    type="file"
                                    hidden
                                    multiple
                                    accept="image/*"
                                    onChange={handleUploadComponents}
                                />
                            </Button>
                        </Grid>
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions sx={{ p: 3 }}>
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

export default ProductFormModal;