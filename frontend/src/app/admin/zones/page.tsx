"use client";
import React, { useState, useEffect } from "react";
import Cookies from "js-cookie";
import { Box, Typography, Button, IconButton, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Snackbar, Alert, FormControl, InputLabel, Select, MenuItem, Grid } from "@mui/material";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { AddCircleOutline, Edit, Delete } from "@mui/icons-material";

import { fetchZonesByStageId, createZone, updateZone, deleteZone } from "@/api/zones";
import { fetchStages } from "@/api/stages";
import { fetchEvents } from "@/api/events";
import ZoneFormModal from "./ZoneFormModal";
import { Zone } from "@/types/Zone";
import { Stage } from "@/types/Stage";
import { Event } from "@/types/Event";

const formatPrice = (price: number) => {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
    }).format(price);
};

export default function ZoneManagementPage() {
    const [zones, setZones] = useState<Zone[]>([]);
    const [stages, setStages] = useState<Stage[]>([]);
    const [events, setEvents] = useState<Event[]>([]);
    const [selectedStageId, setSelectedStageId] = useState<string>("");
    const [selectedEventId, setSelectedEventId] = useState<string>("");

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingZone, setEditingZone] = useState<Zone | null>(null);
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" as "success" | "error" });
    const token = Cookies.get("token");

    useEffect(() => {
        const initData = async () => {
            try {
                const [stagesData, eventsData] = await Promise.all([
                    fetchStages(),
                    fetchEvents()
                ]);
                setStages(stagesData);
                setEvents(eventsData);

                // Mặc định chọn stage đầu tiên nếu có
                if (stagesData.length > 0) setSelectedStageId(stagesData[0]._id);
            } catch (err) {
                console.error("Lỗi tải dữ liệu ban đầu:", err);
            }
        };
        initData();
    }, []);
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
    const filteredEvents = selectedStageId
        ? events.filter(e => {
            if (!e.stage) return false;
            const sId = (typeof e.stage === 'object' && e.stage !== null) ? e.stage._id : e.stage;
            return sId === selectedStageId;
        })
        : events;
    const displayedZones = React.useMemo(() => {
        if (!selectedEventId) return zones;
        const currentEvent = events.find(e => e._id === selectedEventId);
        if (!currentEvent || !currentEvent.zones) {
            return [];
        }
        const eventZoneIds = currentEvent.zones.map((z: any) => {
            return (typeof z === 'object' && z !== null) ? (z._id || z.$oid) : z;
        });
        return zones.filter(zone => eventZoneIds.includes(zone._id));

    }, [zones, selectedEventId, events]);
    const handleEventFilterChange = (eventId: string) => {
        setSelectedEventId(eventId);
        if (!eventId) return;

        const selectedEvent = events.find(e => e._id === eventId);
        if (selectedEvent && selectedEvent.stage) {
            const stageId = (typeof selectedEvent.stage === 'object' && selectedEvent.stage !== null)
                ? selectedEvent.stage._id
                : selectedEvent.stage;
            setSelectedStageId(stageId);
        }
    };
    const handleStageFilterChange = (stageId: string) => {
        setSelectedStageId(stageId);

        if (selectedEventId) {
            const selectedEvent = events.find(e => e._id === selectedEventId);
            let currentEventStageId = "";
            if (selectedEvent && selectedEvent.stage) {
                currentEventStageId = (typeof selectedEvent.stage === 'object' && selectedEvent.stage !== null)
                    ? selectedEvent.stage._id
                    : selectedEvent.stage;
            }

            if (currentEventStageId !== stageId) {
                setSelectedEventId("");
            }
        }
    };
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
            const updatedEvents = await fetchEvents();
            setEvents(updatedEvents);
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
            const updatedEvents = await fetchEvents();
            setEvents(updatedEvents);
        } catch (err: any) {
            setSnackbar({ open: true, message: err.message, severity: "error" });
        } finally {
            setDeleteId(null);
        }
    };

    const columns: GridColDef[] = [
        {
            field: "color", headerName: "Màu", width: 80, renderCell: (p) => (
                <Box sx={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                }}>
                    <Box sx={{ width: 80, height: 20, bgcolor: p.value, borderRadius: '4px' }} />
                </Box>
            )
        },
        { field: "name", headerName: "Tên Khu Vực", flex: 1 },
        {
            field: "type", headerAlign: 'center',
            align: 'center', headerName: "Loại", width: 120
        },
        {
            field: "price", headerAlign: 'center',
            align: 'center', headerName: "Giá", width: 122, renderCell: (p) => formatPrice(p.value)
        },
        { field: "benefits", headerName: "Quyền lợi", width: 380 },
        {
            field: "actions", headerName: "Hành động", headerAlign: 'center', align: 'center', width: 130, sortable: false, renderCell: (params) => (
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
                <Grid size={{ xs: 12, md: 3, sm: 3 }}>
                    <FormControl size="small" fullWidth>
                        <InputLabel>Sân khấu</InputLabel>
                        <Select
                            value={selectedStageId}
                            label="Sân khấu"
                            onChange={(e) => handleStageFilterChange(e.target.value)}
                        >
                            {stages.map(s => <MenuItem key={s._id} value={s._id}>{s.name}</MenuItem>)}
                        </Select>
                    </FormControl>
                </Grid>
                <Grid size={{ xs: 12, md: 3, sm: 3 }}>
                    <FormControl size="small" fullWidth>
                        <InputLabel>Sự kiện</InputLabel>
                        <Select
                            value={selectedEventId}
                            label="Sự kiện"
                            onChange={(e) => handleEventFilterChange(e.target.value)}
                            disabled={!selectedStageId}
                        >
                            <MenuItem value=""><em>Tất cả sự kiện</em></MenuItem>
                            {filteredEvents.map(e => <MenuItem key={e._id} value={e._id}>{e.name}</MenuItem>)}
                        </Select>
                    </FormControl>
                </Grid>

            </Grid>

            <Box sx={{ height: 386, width: "100%" }}>
                <DataGrid
                    rows={displayedZones}
                    columns={columns}
                    getRowId={(row) => row._id}
                    initialState={{
                        pagination: { paginationModel: { pageSize: 10 } },
                    }}
                    pageSizeOptions={[10, 20]}
                />
            </Box>

            <ZoneFormModal
                open={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSave}
                zoneToEdit={editingZone}
                stages={stages}
                events={events}
                defaultStageId={selectedStageId}
                defaultEventId={selectedEventId}
            />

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