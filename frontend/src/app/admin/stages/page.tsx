// File admin/stages/page.tsx
"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { Box, Typography, Button, IconButton, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Alert, Snackbar, Grid } from "@mui/material";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { AddCircleOutline, DesignServices, Edit, Delete } from "@mui/icons-material";
import { fetchStages, createStage, updateStage, deleteStage } from "@/api/stages";
import StageFormModal from "./StageFormModal";
import { Stage } from "@/types/Stage";

export default function StageManagementPage() {
    const [stages, setStages] = useState<Stage[]>([]);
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

    // const handleDelete = async (id: string) => {
    //     if (confirm("Xóa sân khấu sẽ xóa toàn bộ Zone và Ghế?")) {
    //         await deleteStage(id, token);
    //         loadStages();
    //     }
    // };

    const columns: GridColDef[] = [
        { field: "name", headerName: "Tên Sân Khấu", flex: 1 },
        { field: "modelUrl", headerName: "Model URL", width: 540 },
        {
            field: "actions", headerName: "Hành động", width: 150, headerAlign: 'center',
            align: 'center',
            renderCell: (params) => (
                <Box>
                    <IconButton onClick={() => router.push(`/admin/stages/${params.row._id}/design`)}><DesignServices /></IconButton>
                    <IconButton color="error" onClick={() => handleDelete(params.row._id)}><Delete /></IconButton>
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
            <Box sx={{ height: 386, width: "100%" }}>
                <DataGrid rows={stages} columns={columns} getRowId={(row) => row._id} />
            </Box>

            {/* <StageFormModal open={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSave} stageToEdit={editingStage} /> */}

            <StageFormModal
                open={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleCreate}
                stageToEdit={null}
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