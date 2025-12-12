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
} from "@mui/material";
import { Event } from "@/types/Event";
import { Stage } from "@/types/Stage";
import { Zone } from "@/types/Zone";
import { uploadImages } from "@/api/uploads";
import { fetchZonesByIds } from "@/api/zones";

interface FormData {
    name: string;
    slug: string;
    description: string;
    time: string;
    placeName: string;
    placeAddress: string;
    placeCity: string;
    eventType: string;
    stage: string;
    isPublished: boolean;
    image: string;
}

interface EventFormModalProps {
    open: boolean;
    onClose: () => void;
    onSave: (formData: Partial<Event>) => Promise<void>;
    eventToEdit: Event | null;
    stages: Stage[];
}

const initialFormData: FormData = {
    name: "",
    slug: "",
    description: "",
    time: "",
    placeName: "",
    placeAddress: "",
    placeCity: "",
    eventType: "",
    stage: "",
    isPublished: false,
    image: "",
};

// Helper chuyển Date sang yyyy-MM-ddThh:mm
const formatDateTimeForInput = (date: string | Date | undefined): string => {
    if (!date) return "";
    try {
        const d = new Date(date);
        // Lấy độ lệch múi giờ (phút). VD: VN là -420 phút
        const offsetCtx = d.getTimezoneOffset();
        // Trừ đi độ lệch (trừ của số âm thành cộng) để ra giờ địa phương
        const localDate = new Date(d.getTime() - (offsetCtx * 60000));
        return localDate.toISOString().slice(0, 16);
    } catch (e) {
        return "";
    }
}

const EventFormModal: React.FC<EventFormModalProps> = ({
    open,
    onClose,
    onSave,
    eventToEdit,
    stages,
}) => {
    const [formData, setFormData] = useState<FormData>(initialFormData);
    const [isSaving, setIsSaving] = useState(false);
    const [zones, setZones] = useState<Zone[]>([]);
    useEffect(() => {
        if (eventToEdit) {
            setFormData({
                name: eventToEdit.name,
                slug: eventToEdit.slug || "",
                description: Array.isArray(eventToEdit.description)
                    ? eventToEdit.description.join('\n')
                    : (eventToEdit.description || ""),
                time: formatDateTimeForInput(eventToEdit.time),
                placeName: eventToEdit.place?.name || "",
                placeAddress: eventToEdit.place?.address || "",
                placeCity: eventToEdit.place?.city || "",
                eventType: eventToEdit.eventType || "Concert",
                stage: (typeof eventToEdit.stage === 'object' ? eventToEdit.stage?._id : eventToEdit.stage) || "",
                isPublished: eventToEdit.isPublished || false,
                image: eventToEdit.image || "",
            });

            const loadZones = async () => {
                if (eventToEdit.zones && eventToEdit.zones.length > 0) {
                    const zonesData = await fetchZonesByIds(
                        eventToEdit.zones.map((z: any) => (typeof z === "string" ? z : z._id))
                    );
                    setZones(zonesData);
                } else {
                    setZones([]);
                }
            };

            loadZones();
        } else {
            setFormData(initialFormData);
            setZones([]);
        }
    }, [eventToEdit, open]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | { name?: string; value: unknown }>) => {
        const { name, value, type } = e.target as HTMLInputElement;

        if (type === 'checkbox') {
            setFormData((prev) => ({
                ...prev,
                [name as string]: (e.target as HTMLInputElement).checked,
            }));
        } else {
            setFormData((prev) => ({
                ...prev,
                [name as string]: value,
            }));
        }
    };

    const handleStageChange = (_: any, newValue: Stage | null) => {
        setFormData((prev) => ({
            ...prev,
            stage: newValue ? newValue._id : "",
        }));
    };

    useEffect(() => {
        console.log("eventToEdit.zones", eventToEdit?.zones);
    }, [eventToEdit]);


    const handleUploadImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        setIsSaving(true);
        try {
            const uploadedUrls = await uploadImages(Array.from(files));
            if (uploadedUrls.length > 0) {
                setFormData((prev) => ({
                    ...prev,
                    image: prev.image
                        ? prev.image + ",\n" + uploadedUrls.join(",\n")
                        : uploadedUrls.join(",\n"),
                }));
            }
        } catch (error) {
            console.error("Upload image error:", error);
        } finally {
            setIsSaving(false);
        }
    };

    const isImageUrl = (url: string) => {
        return url.match(/\.(jpeg|jpg|gif|png|webp)$/i) || url.includes("r2.dev") || url.startsWith("http");
    }

    const handleUploadDescriptionImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        setIsSaving(true);
        try {
            const uploadedUrls = await uploadImages(Array.from(files));
            if (uploadedUrls.length > 0) {
                setFormData((prev) => ({
                    ...prev,
                    description: prev.description
                        ? prev.description + "\n" + uploadedUrls.join("\n")
                        : uploadedUrls.join("\n"),
                }));
            }
        } catch (error) {
            console.error("Upload description image error:", error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleSubmit = async () => {

        if (!formData.time) {
            alert("Vui lòng chọn thời gian diễn ra sự kiện!");
            return;
        }
        setIsSaving(true);
        const timeISO = new Date(formData.time).toISOString();

        const dataToSave: Partial<Event> = {
            name: formData.name,
            slug: formData.slug || undefined,
            description: formData.description.split('\n').filter(line => line.trim() !== ""),
            time: timeISO as any,
            place: {
                name: formData.placeName,
                address: formData.placeAddress,
                city: formData.placeCity,
            },
            eventType: formData.eventType,
            stage: formData.stage || undefined,
            isPublished: formData.isPublished,
            image: formData.image
        };

        try {
            await onSave(dataToSave);
        } catch (error) {
            console.error("Lỗi khi lưu sự kiện:", error);
        } finally {
            setIsSaving(false);
        }
    };
    const selectedStage = stages.find((s) => s._id === formData.stage) || null;

    return (
        <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
            <DialogTitle>
                {eventToEdit ? "Chỉnh Sửa Sự Kiện" : "Thêm Sự Kiện Mới"}
            </DialogTitle>
            <DialogContent>
                <Grid container spacing={2} sx={{ pt: 2 }}>
                    <Grid size={{ xs: 12, sm: 3 }}>
                        <TextField
                            name="name"
                            label="Tên Sự Kiện"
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
                            <InputLabel>Loại sự kiện</InputLabel>
                            <Select
                                name="eventType"
                                value={formData.eventType}
                                label="Loại sự kiện"
                                onChange={handleChange}
                            >
                                <MenuItem value="Concert">Concert</MenuItem>
                                <MenuItem value="Đêm nhạc">Đêm nhạc</MenuItem>
                                <MenuItem value="Fanmeeting">Fan Meeting</MenuItem>
                                <MenuItem value="Fansite">Fansite</MenuItem>
                                <MenuItem value="Kịch">Kịch</MenuItem>
                                <MenuItem value="Lễ hội">Lễ hội</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
                        <TextField
                            name="time"
                            label="Thời gian diễn ra"
                            type="datetime-local"
                            value={formData.time}
                            onChange={handleChange}
                            InputLabelProps={{ shrink: true }}
                            fullWidth
                            size="small"
                            required
                        />
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6 }} container spacing={1}>
                        <Grid size={{ xs: 12, md: 12 }}>
                            <Box >
                                <TextField
                                    name="description"
                                    label="Nội dung chi tiết (Mỗi dòng là 1 đoạn văn hoặc 1 link ảnh)"
                                    value={formData.description}
                                    onChange={handleChange}
                                    fullWidth
                                    multiline
                                    rows={4}
                                    size="small"
                                />
                            </Box>
                        </Grid>

                        <Grid size={12} container justifyContent="space-between" alignItems="end">
                            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>

                                {formData.description
                                    ? formData.description.split('\n').map((line, index) => {
                                        const text = line.trim();
                                        if (!text) return null;
                                        if (isImageUrl(text)) {
                                            return (
                                                <Box key={index} sx={{ my: 1 }}>
                                                    <Box
                                                        sx={{
                                                            position: "relative",
                                                            width: 100,
                                                            height: 40,
                                                            borderRadius: 1,
                                                            overflow: "hidden",
                                                            border: "1px solid #ddd",
                                                            bgcolor: 'white'
                                                        }}
                                                    >
                                                        <Image
                                                            src={text}
                                                            alt={`desc-img-${index}`}
                                                            fill
                                                            style={{ objectFit: "cover" }}
                                                            onError={(e) => (e.currentTarget.src = "https://placehold.co/140x80?text=Link+Lỗi")}
                                                        />
                                                    </Box>
                                                </Box>
                                            );
                                        }

                                    })
                                    : <Typography variant="caption" color="text.disabled">Chưa có nội dung</Typography>
                                }

                            </Box>
                            <Button
                                variant="outlined"
                                component="label"
                                sx={{ mb: 1 }}
                                disabled={isSaving}
                            >
                                {isSaving ? "Đang tải..." : "Tải ảnh lên"}
                                <input
                                    type="file"
                                    hidden
                                    multiple
                                    accept="image/*"
                                    onChange={handleUploadDescriptionImages}
                                />
                            </Button>
                        </Grid>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }} container spacing={2}>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                name="placeName"
                                label="Tên địa điểm"
                                value={formData.placeName}
                                onChange={handleChange}
                                fullWidth
                                size="small"
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                                name="placeCity"
                                label="Thành phố"
                                value={formData.placeCity}
                                onChange={handleChange}
                                fullWidth
                                size="small"
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 12 }}>
                            <TextField
                                name="placeAddress"
                                label="Địa chỉ"
                                value={formData.placeAddress}
                                onChange={handleChange}
                                fullWidth
                                size="small"
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 12 }} container spacing={2}>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <Autocomplete
                                    options={stages}
                                    getOptionLabel={(option) => option.name}
                                    value={selectedStage}
                                    onChange={handleStageChange}
                                    size="small"
                                    renderInput={(params) => (
                                        <TextField {...params} label="Sân khấu" fullWidth />
                                    )}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'end' }}>
                                <FormControlLabel
                                    control={
                                        <Switch
                                            checked={formData.isPublished}
                                            onChange={handleChange}
                                            name="isPublished"
                                            size="small"
                                        />
                                    }
                                    label="Hiển thị"
                                />
                            </Grid>
                        </Grid>
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6 }} container spacing={2}>
                        <Grid size={12}>
                            <TextField
                                name="image"
                                label="Link Hình Ảnh"
                                value={formData.image}
                                onChange={handleChange}
                                fullWidth
                                placeholder="Nhập URL ảnh"
                                size="small"
                            />
                        </Grid>

                        <Grid size={12} container justifyContent="space-between" alignItems="end">
                            <Box sx={{ display: "flex", flexWrap: "wrap" }}>
                                {formData.image
                                    .split(/,|\n/)
                                    .map((url) => url.trim())
                                    .filter((url) => url)
                                    .map((url, idx) => (
                                        <Box
                                            key={idx}
                                            sx={{
                                                position: "relative",
                                                width: 140,
                                                height: 80,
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
                                                onError={(e) => (e.currentTarget.src = "https://placehold.co/100x100/EEE/31343C?text=Lỗi")}
                                            />
                                        </Box>
                                    ))}
                            </Box>
                            <Button
                                variant="outlined"
                                component="label"
                                sx={{ mt: 2 }}
                                disabled={isSaving}
                            >
                                {isSaving ? "Đang tải..." : "Tải ảnh lên"}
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


                    {zones.length > 0 && (
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <Box sx={{ border: '1px solid #ddd', borderRadius: 1, overflow: 'hidden' }}>
                                {zones.map((zone) => (
                                    <Box
                                        key={zone._id}
                                        sx={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            px: 2,
                                            py: 0.9,
                                            bgcolor: '#f9f9f9',
                                            borderBottom: '1px solid #eee',
                                            '&:last-child': { borderBottom: 'none' },
                                        }}
                                    >
                                        <Typography variant="inherit">
                                            {zone.name}
                                        </Typography>
                                        <Typography variant="body2">
                                            {zone.type}
                                        </Typography>
                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                            {zone.price.toLocaleString('vi-VN')} VND
                                        </Typography>
                                        <Box
                                            sx={{
                                                width: 60,
                                                height: 20,
                                                bgcolor: zone.color
                                            }}
                                        />
                                    </Box>
                                ))}
                            </Box>
                        </Grid>
                    )}
                </Grid>
            </DialogContent>
            <DialogActions sx={{ p: 3 }}>
                <Button onClick={onClose} color="inherit" disabled={isSaving}>
                    Hủy
                </Button>
                <Button onClick={handleSubmit} variant="contained" disabled={isSaving}>
                    {isSaving ? <CircularProgress size={24} /> : "Lưu"}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default EventFormModal;