// File admin/stages/StageFormModal.tsx
"use client";
import React, { useState, useEffect } from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Grid, CircularProgress } from "@mui/material";
import { Stage } from "@/types/Stage";

interface StageFormModalProps {
    open: boolean;
    onClose: () => void;
    onSave: (data: Partial<Stage>) => Promise<void>;
    stageToEdit: Stage | null;
}

export default function StageFormModal({ open, onClose, onSave, stageToEdit }: StageFormModalProps) {
    const [formData, setFormData] = useState({ name: "", modelUrl: "" });
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (stageToEdit) {
            setFormData({ name: stageToEdit.name, modelUrl: stageToEdit.modelUrl || "" });
        } else {
            setFormData({ name: "", modelUrl: "" });
        }
    }, [stageToEdit, open]);

    const handleSubmit = async () => {
        setIsSaving(true);
        await onSave(formData);
        setIsSaving(false);
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>{stageToEdit ? "Sửa Sân Khấu" : "Thêm Sân Khấu"}</DialogTitle>
            <DialogContent sx={{ pt: 2 }}>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                    <Grid size={12}>
                        <TextField
                            label="Tên Sân Khấu"
                            fullWidth
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                    </Grid>
                    <Grid size={12}>
                        <TextField
                            label="URL Mô hình 3D (nếu có)"
                            fullWidth
                            value={formData.modelUrl}
                            onChange={(e) => setFormData({ ...formData, modelUrl: e.target.value })}
                        />
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} color="inherit">Hủy</Button>
                <Button onClick={handleSubmit} variant="contained" disabled={isSaving}>
                    {isSaving ? <CircularProgress size={20} /> : "Lưu"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}