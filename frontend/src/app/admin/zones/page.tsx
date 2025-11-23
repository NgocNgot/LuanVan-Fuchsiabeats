"use client";
import React, { useState, useEffect } from "react";
import Cookies from "js-cookie";
import { Box, Typography, Button, IconButton, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Snackbar, Alert, FormControl, InputLabel, Select, MenuItem, Grid } from "@mui/material";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { AddCircleOutline, Edit, Delete } from "@mui/icons-material";
import { fetchZonesByStageId, createZone, updateZone, deleteZone } from "@/api/zones";
import { fetchStages } from "@/api/stages";
import ZoneFormModal from "./ZoneFormModal";
import { Zone } from "@/types/Zone";
import { Stage } from "@/types/Stage";

const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
    }).format(price);
};

export default function ZoneManagementPage() {
    const [zones, setZones] = useState<Zone[]>([]);
    const [stages, setStages] = useState<Stage[]>([]);
    const [selectedStageId, setSelectedStageId] = useState<string>("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingZone, setEditingZone] = useState<Zone | null>(null);
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" as "success" | "error" });
    const token = Cookies.get("token");

    // Load stages first
    useEffect(() => {
        fetchStages().then(data => {
            setStages(data);
            if (data.length > 0) setSelectedStageId(data[0]._id);
        });
    }, []);

    // Load zones when stage changes
    const loadZones = async () => {
        if (!selectedStageId) return;
        try {
            const data = await fetchZonesByStageId(selectedStageId);
            setZones(data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => { loadZones(); }, [selectedStageId]);

    const handleSave = async (data: Partial<Zone>) => {
        try {
            if (editingZone) {
                await updateZone(editingZone._id, data, token);
                setSnackbar({ open: true, message: "Cập nhật khu vực thành công!", severity: "success" });
            }
            else {
                await createZone(data, token);
                setSnackbar({ open: true, message: "Thêm khu vực thành công!", severity: "success" });
            }
            loadZones();
            setIsModalOpen(false);
        } catch (err: any) {
            setSnackbar({ open: true, message: err.message, severity: "error" });
        }
    };

    const handleDelete = async () => {
        if (!deleteId) return;
        try {
            await deleteZone(deleteId, token);
            setSnackbar({ open: true, message: "Xóa khu vực thành công!", severity: "success" });
            loadZones();
        } catch (err: any) {
            setSnackbar({ open: true, message: err.message, severity: "error" });
        } finally {
            setDeleteId(null);
        }
    };

    const columns: GridColDef[] = [
        { field: "name", headerName: "Tên Khu Vực", flex: 1 },
        { field: "type", headerName: "Loại", width: 120 },
        { field: "price", headerName: "Giá", width: 120, renderCell: (p) => formatPrice(p.value) },
        { field: "color", headerName: "Màu", width: 100, renderCell: (p) => <Box sx={{ width: 20, height: 20, bgcolor: p.value, border: '1px solid #ccc' }} /> },
        {
            field: "actions", headerName: "Hành động", width: 120, renderCell: (params) => (
                <>
                    <IconButton onClick={() => { setEditingZone(params.row); setIsModalOpen(true); }}><Edit /></IconButton>
                    <IconButton color="error" onClick={() => setDeleteId(params.row._id)}><Delete /></IconButton>
                </>
            )
        }
    ];

    return (
        <Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                <Typography variant="h5" component="h1" fontWeight="bold">QUẢN LÝ KHU VỰC</Typography>
                <Box display="flex" gap={2}>
                    <Button variant="contained" startIcon={<AddCircleOutline />} onClick={() => { setEditingZone(null); setIsModalOpen(true); }} disabled={!selectedStageId}>
                        Thêm Khu Vực
                    </Button>
                </Box>
            </Box>
            <Grid container spacing={2} sx={{ mb: 2 }}>
                <FormControl size="small" sx={{ minWidth: 200 }}>
                    <InputLabel>Chọn Sân Khấu</InputLabel>
                    <Select value={selectedStageId} label="Chọn Sân Khấu" onChange={(e) => setSelectedStageId(e.target.value)}>
                        {stages.map(s => <MenuItem key={s._id} value={s._id}>{s.name}</MenuItem>)}
                    </Select>
                </FormControl>
            </Grid>

            <Box sx={{ height: 386, width: "100%" }}>
                <DataGrid rows={zones} columns={columns} getRowId={(row) => row._id} />
            </Box>

            <ZoneFormModal open={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSave} zoneToEdit={editingZone} stages={stages} />

            <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
                <DialogTitle>Xác nhận xóa khu vực?</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Hành động này không thể hoàn tác. Bạn có chắc chắn muốn xoá vĩnh viễn khu vực này không?
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteId(null)}>Hủy</Button>
                    <Button onClick={handleDelete} color="error">Xác nhận xóa</Button>
                </DialogActions>
            </Dialog>

            <Snackbar open={snackbar.open}
                autoHideDuration={6000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
}