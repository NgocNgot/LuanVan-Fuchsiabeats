"use client";
import React, { useState } from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Grid, CircularProgress, FormControl, InputLabel, Select, MenuItem, Typography } from "@mui/material";
import { Zone } from "@/types/Zone";
import { Stage } from "@/types/Stage";

interface SeatBulkModalProps {
    open: boolean;
    onClose: () => void;
    onGenerate: (data: any) => Promise<void>;
    zones: Zone[];
    stages: Stage[];
    selectedStageId: string;
    selectedZoneId: string;
}

export default function SeatBulkModal({ open, onClose, onGenerate, zones, stages, selectedStageId, selectedZoneId }: SeatBulkModalProps) {
    const [prefix, setPrefix] = useState("A");
    const [count, setCount] = useState(100);
    // Mặc định vị trí dummy, vì logic 3D phức tạp sẽ cần tool riêng, ở đây chỉ quản lý data
    const [position, setPosition] = useState({ x: 0, y: 0, z: 0 });
    const [isSaving, setIsSaving] = useState(false);

    const handleGenerate = async () => {
        setIsSaving(true);
        const payload = {
            stageId: selectedStageId,
            zoneId: selectedZoneId,
            prefix,
            count: Number(count),
            position: {
                x: Number(position.x),
                y: Number(position.y),
                z: Number(position.z)
            }
        };
        await onGenerate(payload);
        setIsSaving(false);
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>Tạo Ghế Hàng Loạt</DialogTitle>
            <DialogContent sx={{ pt: 2 }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Hệ thống sẽ tạo {count} ghế với mã bắt đầu từ {prefix}-001 đến {prefix}-{String(count).padStart(3, '0')}.
                </Typography>
                <Grid container spacing={2}>
                    <Grid item xs={6}>
                        <TextField label="Tiền tố (VD: ROW-A)" fullWidth value={prefix} onChange={(e) => setPrefix(e.target.value)} />
                    </Grid>
                    <Grid item xs={6}>
                        <TextField type="number" label="Số lượng ghế" fullWidth value={count} onChange={(e) => setCount(Number(e.target.value))} />
                    </Grid>
                    <Grid item xs={12}>
                        <Typography variant="caption">Vị trí trung tâm (Dành cho map 3D)</Typography>
                    </Grid>
                    <Grid item xs={4}>
                        <TextField type="number" label="X" fullWidth value={position.x} onChange={(e) => setPosition({ ...position, x: e.target.value })} />
                    </Grid>
                    <Grid item xs={4}>
                        <TextField type="number" label="Y" fullWidth value={position.y} onChange={(e) => setPosition({ ...position, y: e.target.value })} />
                    </Grid>
                    <Grid item xs={4}>
                        <TextField type="number" label="Z" fullWidth value={position.z} onChange={(e) => setPosition({ ...position, z: e.target.value })} />
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Hủy</Button>
                <Button onClick={handleGenerate} variant="contained" disabled={isSaving}>
                    {isSaving ? "Đang tạo..." : "Xác nhận tạo"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}