"use client";
import React, { useState, useEffect } from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Grid, CircularProgress, MenuItem, Select, FormControl, InputLabel } from "@mui/material";
import { Zone } from "@/types/Zone";
import { Stage } from "@/types/Stage";

interface ZoneFormModalProps {
    open: boolean;
    onClose: () => void;
    onSave: (data: Partial<Zone>) => Promise<void>;
    zoneToEdit: Zone | null;
    stages: Stage[];
}

export default function ZoneFormModal({ open, onClose, onSave, zoneToEdit, stages }: ZoneFormModalProps) {
    const [formData, setFormData] = useState<Partial<Zone>>({ name: "", price: 0, type: "Standing", color: "#000000", stage: "" });
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (zoneToEdit) {
            setFormData({
                name: zoneToEdit.name,
                price: zoneToEdit.price,
                type: zoneToEdit.type,
                color: zoneToEdit.color,
                benefits: zoneToEdit.benefits,
                stage: typeof zoneToEdit.stage === 'object' ? zoneToEdit.stage._id : zoneToEdit.stage
            });
        } else {
            setFormData({ name: "", benefits: "", price: 0, type: "Standing", color: "#000000", stage: stages[0]?._id || "" });
        }
    }, [zoneToEdit, open, stages]);

    const handleSubmit = async () => {
        setIsSaving(true);
        await onSave(formData);
        setIsSaving(false);
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>{zoneToEdit ? "Sửa Khu Vực" : "Thêm Khu Vực Mới"}</DialogTitle>
            <DialogContent sx={{ pt: 2 }}>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField label="Tên Khu Vực" fullWidth value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField label="Quyền lợi" fullWidth value={formData.benefits} onChange={(e) => setFormData({ ...formData, benefits: e.target.value })} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <FormControl fullWidth>
                            <InputLabel>Sân Khấu</InputLabel>
                            <Select
                                value={formData.stage}
                                label="Sân Khấu"
                                onChange={(e) => setFormData({ ...formData, stage: e.target.value as string })}
                            >
                                {stages.map(s => <MenuItem key={s._id} value={s._id}>{s.name}</MenuItem>)}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField type="number" label="Giá Vé" fullWidth value={formData.price} onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <FormControl fullWidth>
                            <InputLabel>Loại</InputLabel>
                            <Select value={formData.type} label="Loại" onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}>
                                <MenuItem value="Standing">Standing</MenuItem>
                                <MenuItem value="Seated">Seated</MenuItem>
                                <MenuItem value="VIP">VIP</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField type="color" label="Màu sắc" fullWidth value={formData.color} onChange={(e) => setFormData({ ...formData, color: e.target.value })} />
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Hủy</Button>
                <Button onClick={handleSubmit} variant="contained" disabled={isSaving}>{isSaving ? "Đang lưu..." : "Lưu"}</Button>
            </DialogActions>
        </Dialog>
    );
}