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
    events: Event[];
    defaultStageId?: string;
    defaultEventId?: string;
}

export default function ZoneFormModal({ open, onClose, onSave, zoneToEdit, stages, events, defaultStageId, defaultEventId }: ZoneFormModalProps) {
    const [selectedEventId, setSelectedEventId] = useState<string>("");
    const [formData, setFormData] = useState<Partial<Zone>>({ name: "", price: 0, type: "Standing", color: "#000000", stage: "" });
    const [isSaving, setIsSaving] = useState(false);
    const filteredModalEvents = formData.stage
        ? events.filter(e => {
            if (!e.stage) return false; // Bỏ qua nếu null
            const sId = (typeof e.stage === 'object' && e.stage !== null) ? e.stage._id : e.stage;
            return sId === formData.stage;
        })
        : events;

    useEffect(() => {
        if (open) {
            if (zoneToEdit) {
                setFormData({
                    name: zoneToEdit.name,
                    price: zoneToEdit.price,
                    type: zoneToEdit.type,
                    color: zoneToEdit.color,
                    benefits: zoneToEdit.benefits || "",
                    stage: typeof zoneToEdit.stage === 'object' ? zoneToEdit.stage._id : zoneToEdit.stage
                });

                const zoneStageId = zoneToEdit.stage && (typeof zoneToEdit.stage === 'object')
                    ? zoneToEdit.stage._id
                    : zoneToEdit.stage;

                const foundEvent = events.find(e => {
                    if (!e.stage) return false;
                    const eStageId = (typeof e.stage === 'object' && e.stage !== null) ? e.stage._id : e.stage;
                    return eStageId === zoneStageId;
                });
                setSelectedEventId(foundEvent ? foundEvent._id : "");
            } else {
                setSelectedEventId(defaultEventId);
                setFormData({
                    name: "", benefits: "", price: 0, type: "Standing", color: "#000000",
                    stage: defaultStageId || (stages[0]?._id || "")
                });
            }
        }
    }, [zoneToEdit, open, stages, defaultStageId, defaultEventId, events]);
    const handleStageChange = (newStageId: string) => {
        setFormData({ ...formData, stage: newStageId });

        const currentEvent = events.find(e => e._id === selectedEventId);
        let currentEventStageId = "";

        if (currentEvent && currentEvent.stage) {
            currentEventStageId = (typeof currentEvent.stage === 'object' && currentEvent.stage !== null)
                ? currentEvent.stage._id
                : currentEvent.stage;
        }

        if (selectedEventId && currentEventStageId !== newStageId) {
            setSelectedEventId("");
        }
    };

    const handleEventChange = (eventId: string) => {
        setSelectedEventId(eventId);
        if (!eventId) return;

        const selectedEvent = events.find(e => e._id === eventId);
        if (selectedEvent && selectedEvent.stage) {
            const stageId = (typeof selectedEvent.stage === 'object' && selectedEvent.stage !== null)
                ? selectedEvent.stage._id
                : selectedEvent.stage;
            setFormData(prev => ({ ...prev, stage: stageId }));
        }
    };
    const handleSubmit = async () => {
        setIsSaving(true);
        const payload = {
            ...formData,
            eventId: selectedEventId
        };

        await onSave(payload);
        setIsSaving(false);
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>{zoneToEdit ? "Sửa Khu Vực" : "Thêm Khu Vực Mới"}</DialogTitle>
            <DialogContent sx={{ pt: 2 }}>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <FormControl size="small" fullWidth required>
                            <InputLabel>Thuộc Sân Khấu</InputLabel>
                            <Select
                                value={formData.stage}
                                label="Thuộc Sân Khấu"
                                onChange={(e) => handleStageChange(e.target.value as string)}
                            >
                                {stages.map(s => <MenuItem key={s._id} value={s._id}>{s.name}</MenuItem>)}
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6 }}>
                        <FormControl size="small" fullWidth>
                            <InputLabel>Thuộc Sự Kiện</InputLabel>
                            <Select
                                value={selectedEventId}
                                label="Thuộc Sự Kiện"
                                onChange={(e) => handleEventChange(e.target.value)}
                                disabled={!formData.stage} // Disable nếu chưa có Stage (thường là luôn có)
                            >
                                <MenuItem value=""><em>-- Chọn sự kiện --</em></MenuItem>
                                {filteredModalEvents.map(e => <MenuItem key={e._id} value={e._id}>{e.name}</MenuItem>)}
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField size="small" label="Tên Khu Vực" fullWidth required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField size="small" type="number" label="Giá Vé" fullWidth required value={formData.price} onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <FormControl size="small" fullWidth>
                            <InputLabel>Loại</InputLabel>
                            <Select value={formData.type} label="Loại" onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}>
                                <MenuItem value="Standing">Standing (Đứng)</MenuItem>
                                <MenuItem value="Seated">Seated (Ngồi)</MenuItem>
                                <MenuItem value="VIP">VIP</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField size="small" type="color" label="Màu sắc" fullWidth value={formData.color} onChange={(e) => setFormData({ ...formData, color: e.target.value })} />
                    </Grid>
                    <Grid size={12}>
                        <TextField label="Quyền lợi (Benefits)" fullWidth multiline rows={2} value={formData.benefits} onChange={(e) => setFormData({ ...formData, benefits: e.target.value })} />
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Hủy</Button>
                <Button onClick={handleSubmit} variant="contained" disabled={!formData.name || !formData.stage || isSaving}>
                    {isSaving ? "Đang lưu..." : "Lưu"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}