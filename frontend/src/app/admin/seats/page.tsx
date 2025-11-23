"use client";
import React, { useState, useEffect } from "react";
import Cookies from "js-cookie";
import { Box, Typography, Button, IconButton, Dialog, DialogActions, DialogTitle, Grid, Snackbar, Alert, FormControl, InputLabel, Select, MenuItem, DialogContentText, DialogContent } from "@mui/material";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { AddCircleOutline, Delete } from "@mui/icons-material";
import { fetchSeatsByZoneId, createSeatsBulk, deleteSeat } from "@/api/seats";
import { fetchZonesByStageId } from "@/api/zones";
import { fetchStages } from "@/api/stages";
import SeatBulkModal from "./SeatBulkModal";
import { Seat } from "@/types/Seat";
import { Zone } from "@/types/Zone";
import { Stage } from "@/types/Stage";

export default function SeatManagementPage() {
    const [seats, setSeats] = useState<Seat[]>([]);
    const [stages, setStages] = useState<Stage[]>([]);
    const [zones, setZones] = useState<Zone[]>([]);

    const [selectedStageId, setSelectedStageId] = useState<string>("");
    const [selectedZoneId, setSelectedZoneId] = useState<string>("");

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" as "success" | "error" });
    const token = Cookies.get("token");

    // 1. Load Stages
    useEffect(() => {
        fetchStages().then(data => {
            setStages(data);
            if (data.length > 0) setSelectedStageId(data[0]._id);
        });
    }, []);

    // 2. Load Zones when Stage changes
    useEffect(() => {
        if (selectedStageId) {
            fetchZonesByStageId(selectedStageId).then(data => {
                setZones(data);
                if (data.length > 0) setSelectedZoneId(data[0]._id);
                else setSelectedZoneId("");
            });
        }
    }, [selectedStageId]);

    // 3. Load Seats when Zone changes
    const loadSeats = async () => {
        if (!selectedZoneId) {
            setSeats([]);
            return;
        }
        try {
            const data = await fetchSeatsByZoneId(selectedZoneId);
            setSeats(data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => { loadSeats(); }, [selectedZoneId]);

    const handleGenerateBulk = async (payload: any) => {
        try {
            await createSeatsBulk(payload, token);
            setSnackbar({ open: true, message: "Tạo ghế thành công!", severity: "success" });
            loadSeats();
            setIsModalOpen(false);
        } catch (err: any) {
            setSnackbar({ open: true, message: err.message, severity: "error" });
        }
    };

    const handleDelete = async () => {
        if (!deleteId) return;
        try {
            await deleteSeat(deleteId, token);
            setSnackbar({ open: true, message: "Xóa ghế thành công!", severity: "success" });
            // Xóa local để đỡ phải fetch lại
            setSeats(prev => prev.filter(s => s._id !== deleteId));
        } catch (err: any) {
            setSnackbar({ open: true, message: err.message, severity: "error" });
        } finally {
            setDeleteId(null);
        }
    };

    const columns: GridColDef[] = [
        { field: "seatNumber", headerName: "Số Ghế", flex: 1 },
        {
            field: "isBooked",
            headerName: "Trạng thái",
            width: 150,
            renderCell: (params) => (
                <Typography color={params.value ? "error" : "success"}>
                    {params.value ? "Đã đặt" : "Trống"}
                </Typography>
            )
        },
        {
            field: "actions", headerName: "Hành động", width: 100, renderCell: (params) => (
                <IconButton color="error" onClick={() => setDeleteId(params.row._id)}><Delete /></IconButton>
            )
        }
    ];

    return (
        <Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                <Typography variant="h5" component="h1" fontWeight="bold">QUẢN LÝ GHẾ NGỒI</Typography>
                <Button
                    variant="contained"
                    startIcon={<AddCircleOutline />}
                    onClick={() => setIsModalOpen(true)}
                    disabled={!selectedZoneId}
                >
                    Tạo Ghế
                </Button>
            </Box>

            <Grid container spacing={2} sx={{ mb: 2 }}>
                <FormControl size="small" sx={{ minWidth: 150 }}>
                    <InputLabel>Sân Khấu</InputLabel>
                    <Select value={selectedStageId} label="Sân Khấu" onChange={(e) => setSelectedStageId(e.target.value)}>
                        {stages.map(s => <MenuItem key={s._id} value={s._id}>{s.name}</MenuItem>)}
                    </Select>
                </FormControl>
                <FormControl size="small" sx={{ minWidth: 150 }}>
                    <InputLabel>Khu Vực</InputLabel>
                    <Select value={selectedZoneId} label="Khu Vực" onChange={(e) => setSelectedZoneId(e.target.value)}>
                        {zones.map(z => <MenuItem key={z._id} value={z._id}>{z.name}</MenuItem>)}
                    </Select>
                </FormControl>
            </Grid>

            <Box sx={{ height: 386, width: "100%" }}>
                <DataGrid
                    rows={seats}
                    columns={columns}
                    getRowId={(row) => row._id}
                    initialState={{ pagination: { paginationModel: { pageSize: 100 } } }} // Ghế thì hiển thị nhiều hơn
                    pageSizeOptions={[100, 200, 500]}
                />
            </Box>

            <SeatBulkModal
                open={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onGenerate={handleGenerateBulk}
                stages={stages}
                zones={zones}
                selectedStageId={selectedStageId}
                selectedZoneId={selectedZoneId}
            />

            <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
                <DialogTitle>Xác nhận xóa ghế này?</DialogTitle>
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

            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
}