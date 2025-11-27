// File admin/stages/page.tsx
"use client";
import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Cookies from "js-cookie";
import { Box, Typography, Button, IconButton, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Alert, Snackbar, Tooltip, TextField, Grid } from "@mui/material";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { AddCircleOutline, DesignServices, Edit, Delete } from "@mui/icons-material";
import { fetchStages, createStage, updateStage, deleteStage } from "@/api/stages";
import StageFormModal from "./StageFormModal";
import { Stage } from "@/types/Stage";

export default function StageManagementPage() {
    const [stages, setStages] = useState<Stage[]>([]);
    const [searchText, setSearchText] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingStage, setEditingStage] = useState<Stage | null>(null);
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" as "success" | "error" });
    const token = Cookies.get("token");
    const router = useRouter();

    const loadStages = async () => {
        try {
            const data = await fetchStages();
            setStages(data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => { loadStages(); }, []);

    const filteredStages = useMemo(() => {
        return stages.filter((stage) =>
            stage.name.toLowerCase().includes(searchText.toLowerCase())
        );
    }, [stages, searchText]);
    const handleEditClick = (stage: Stage) => {
        setEditingStage(stage);
        setIsModalOpen(true);
    };
    const handleCreate = async (data: Partial<Stage>) => {
        const res = await createStage(data, token);
        router.push(`/admin/stages/${res.data._id}/design`);
    };

    const handleSave = async (data: Partial<Stage>) => {
        try {
            if (editingStage) {
                await updateStage(editingStage._id, data, token);
                setSnackbar({ open: true, message: "Cập nhật sân khấu thành công!", severity: "success" });
            }
            else {
                await createStage(data, token);
                setSnackbar({ open: true, message: "Thêm sân khấu thành công!", severity: "success" });
            }

            loadStages();
            setIsModalOpen(false);
        } catch (err: any) {
            setSnackbar({ open: true, message: err.message, severity: "error" });
        }
    };

    const handleDelete = async () => {
        if (!deleteId) return;
        try {
            await deleteStage(deleteId, token);
            setSnackbar({ open: true, message: "Xóa sân khấu thành công!", severity: "success" });
            loadStages();
        } catch (err: any) {
            setSnackbar({ open: true, message: err.message, severity: "error" });
        } finally {
            setDeleteId(null);
        }
    };

    const columns: GridColDef[] = [
        { field: "name", headerName: "Tên Sân Khấu", flex: 1, minWidth: 120 },
        {
            field: "seatCount",
            headerName: "Số ghế",
            width: 120,
            align: "center",
            headerAlign: "center",
            type: 'number',
            valueGetter: (params, row) => row.seatCount || 0
        },
        { field: "modelUrl", headerName: "Model URL", flex: 1, minWidth: 450 },
        {
            field: "actions", headerName: "Hành động", width: 150, headerAlign: 'center',
            align: 'center',
            renderCell: (params) => (
                <Box>
                    <Tooltip title="Xem chi tiết">
                        <IconButton onClick={() => router.push(`/admin/stages/${params.row._id}/design`)} color="info"><DesignServices /></IconButton>
                    </Tooltip>
                    <Tooltip title="Chỉnh sửa">
                        <IconButton
                            onClick={() => handleEditClick(params.row as Stage)}
                        >
                            <Edit fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Xóa">
                        <IconButton color="error" onClick={() => setDeleteId(params.row._id)}><Delete /></IconButton>
                    </Tooltip>
                </Box>
            )
        }
    ];

    return (
        <Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                <Typography variant="h5" component="h1" fontWeight="bold">
                    QUẢN LÝ SÂN KHẤU
                </Typography>

                <Button variant="contained"
                    startIcon={<AddCircleOutline />}
                    onClick={() => { setEditingStage(null); setIsModalOpen(true); }}
                >
                    Thêm Sân Khấu
                </Button>
            </Box>
            <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid size={5}>
                    <TextField
                        label="Tìm kiếm sân khấu..."
                        variant="outlined"
                        size="small"
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        fullWidth
                    />
                </Grid>

            </Grid>

            <Box sx={{ height: 386, width: "100%" }}>
                <DataGrid rows={filteredStages}
                    columns={columns}
                    getRowId={(row) => row._id}
                    initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                    pageSizeOptions={[10, 25, 50]}
                    rowHeight={68}
                    sx={{
                        '& .MuiDataGrid-cell:focus-within, & .MuiDataGrid-cell:focus': {
                            outline: 'none !important',
                        },
                        '& .MuiDataGrid-columnHeader:focus-within, & .MuiDataGrid-columnHeader:focus': {
                            outline: 'none !important',
                        },
                        '& .MuiDataGrid-cell':
                            { display: 'flex', alignItems: 'center' },
                        '& .MuiDataGrid-cell:not(.MuiDataGrid-cell--textLeft)': {
                            justifyContent: 'center',
                        },
                    }}
                />
            </Box>
            <StageFormModal
                open={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSave}
                stageToEdit={editingStage}
            />

            <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
                <DialogTitle>Xác nhận xóa sân khấu?</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Hành động này không thể hoàn tác. Bạn có chắc chắn muốn xoá vĩnh viễn sân khấu này không?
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
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
                <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
}