"use client";

import React, { useState, useEffect, useMemo } from "react";
import Cookies from "js-cookie";
import axios from "axios";
import {
    Box, Typography, CircularProgress, Alert, IconButton, Tooltip,
    Dialog, Button, TextField, Grid, FormControl, InputLabel,
    Select, MenuItem, Chip, Divider, DialogTitle, DialogContent, DialogActions
} from "@mui/material";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { Close, EventSeatRounded, QrCodeScanner, Visibility } from "@mui/icons-material";
import { useQRCode } from "next-qrcode";
import { format } from "date-fns";
import { Ticket } from "@/types/Ticket";
import { Zone } from "@/types/Zone";
import { getAllTicketsAPI } from "@/api/tickets";
import { fetchZonesByStageId } from "@/api/zones";


export default function TicketManagementPage() {
    const token = Cookies.get("token");
    const { Canvas } = useQRCode();

    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [allZones, setAllZones] = useState<Zone[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Filters
    const [searchText, setSearchText] = useState("");
    const [eventFilter, setEventFilter] = useState("all");
    const [zoneFilter, setZoneFilter] = useState("all");
    const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

    useEffect(() => {
        const loadData = async () => {
            if (!token) return;
            try {
                setIsLoading(true);
                const ticketsData = await getAllTicketsAPI(token);
                setTickets(ticketsData);

                const stageIds = new Set<string>();
                ticketsData.forEach(t => {
                    const evt = t.event as any;
                    const sId = (evt?.stage && typeof evt.stage === 'object') ? evt.stage._id : evt?.stage;
                    if (sId) stageIds.add(sId);
                });

                if (stageIds.size > 0) {
                    const zonesPromises = Array.from(stageIds).map(id => fetchZonesByStageId(id));
                    const zonesResults = await Promise.all(zonesPromises);
                    const flatZones = zonesResults.flat();
                    setAllZones(flatZones);
                }

            } catch (err) {
                console.error(err);
                setError("Lỗi tải dữ liệu (Vé hoặc Khu vực).");
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, [token]);

    // Tìm Zone cho một ghế cụ thể
    const findZoneForSeat = (seatId: string | undefined) => {
        if (!seatId || allZones.length === 0) return null;
        return allZones.find(z => z.seats.includes(seatId));
    };

    const uniqueEvents = useMemo(() => {
        const events = new Map();
        tickets.forEach(t => {
            const evt = t.event as any;
            if (evt?._id) events.set(evt._id, evt.name);
        });
        return Array.from(events.entries());
    }, [tickets]);

    const uniqueZones = useMemo(() => {
        return allZones.map(z => ({ id: z._id, name: z.name }));
    }, [allZones]);

    const filteredTickets = useMemo(() => {
        return tickets.filter(t => {
            const evt = t.event as any;
            const seat = (t.eventSeat as any)?.seat;
            const matchedZone = findZoneForSeat(seat?._id);

            if (eventFilter !== "all" && evt?._id !== eventFilter) return false;
            if (zoneFilter !== "all" && matchedZone?._id !== zoneFilter) return false;
            // Search
            if (searchText) {
                const searchLower = searchText.toLowerCase();
                const ticketId = t._id.toLowerCase();
                const customerName = (t.customer as any)?.user?.name?.toLowerCase() || "";
                const evtName = evt?.name?.toLowerCase() || "";

                if (!ticketId.includes(searchLower) && !customerName.includes(searchLower) && !evtName.includes(searchLower)) {
                    return false;
                }
            }
            return true;
        });
    }, [tickets, searchText, eventFilter, zoneFilter, allZones]);

    const columns: GridColDef[] = [
        { field: "_id", headerName: "Mã vé sự kiện", width: 220, renderCell: (p) => <Typography variant="body2" sx={{ fontFamily: "monospace", marginLeft: "8px" }}>{p.value}</Typography> },
        {
            field: "customer", headerName: "Khách hàng", width: 160,
            renderCell: (p) => <Typography>{(p.value as any)?.user?.name}</Typography>
        },
        {
            field: "event", headerName: "Sự kiện", flex: 1, minWidth: 160,
            renderCell: (p) => <Typography >{(p.value as any)?.name}</Typography>
        },
        {
            field: "zone", headerName: "Khu vực", width: 120, align: 'center', headerAlign: 'center',
            renderCell: (params) => {
                const seatId = (params.row.eventSeat as any)?.seat?._id;
                const zone = findZoneForSeat(seatId);
                const zoneName = zone ? zone.name : "N/A";

                return (
                    <Typography >{zoneName}</Typography>
                );
            }
        },
        {
            field: "eventSeat", headerName: "Ghế", width: 90, align: 'center', headerAlign: 'center',
            valueGetter: (params, row) => (row.eventSeat as any)?.seat?.seatNumber || "N/A",
            renderCell: (p) => (
                <Typography color="primary" variant="body2" fontWeight="bold" >{p.value}</Typography>
            )
        },
        {
            field: "price", headerName: "Giá", width: 120, align: 'center', headerAlign: 'center',
            renderCell: (p) => <Typography variant="body2" fontWeight="bold">{p.value?.toLocaleString('vi-VN')} đ</Typography>
        },

        {
            field: "actions", headerName: "Hành động", width: 110, align: 'center', headerAlign: 'center', sortable: false,
            renderCell: (p) => (
                <Box>
                    <Tooltip title="Xem chi tiết">
                        <IconButton size="small" ><Visibility fontSize="small" /></IconButton>
                    </Tooltip>
                    <Tooltip title="Xem mã QR">
                        <IconButton color="info" onClick={() => setSelectedTicket(p.row)}>
                            <QrCodeScanner />
                        </IconButton>
                    </Tooltip>
                </Box>
            )
        }
    ];

    if (isLoading) return <Box display="flex" justifyContent="center" height="80vh" alignItems="center"><CircularProgress /></Box>;
    if (error) return <Alert severity="error">{error}</Alert>;

    return (
        <Box>
            <Typography variant="h5" fontWeight="bold" mb={3} sx={{ textTransform: 'uppercase' }}>Quản lý Vé sự kiện</Typography>
            <Grid container spacing={2} alignItems="center" mb={2}>
                <Grid size={{ xs: 12, md: 5 }}>
                    <TextField
                        label="Tìm kiếm (Mã, Tên khách, Sự kiện)..."
                        variant="outlined" size="small" fullWidth
                        value={searchText} onChange={(e) => setSearchText(e.target.value)}

                    />
                </Grid>
                <Grid size={{ xs: 12, md: 3 }}>
                    <FormControl fullWidth size="small">
                        <InputLabel>Sự kiện</InputLabel>
                        <Select value={eventFilter} label="Sự kiện" onChange={(e) => setEventFilter(e.target.value)}>
                            <MenuItem value="all">Tất cả</MenuItem>
                            {uniqueEvents.map(([id, name]: any) => (
                                <MenuItem key={id} value={id}>{name}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Grid>
                <Grid size={{ xs: 12, md: 3 }}>
                    <FormControl fullWidth size="small">
                        <InputLabel>Khu vực</InputLabel>
                        <Select value={zoneFilter} label="Khu vực" onChange={(e) => setZoneFilter(e.target.value)}>
                            <MenuItem value="all">Tất cả</MenuItem>
                            {uniqueZones.map((z: any) => (
                                <MenuItem key={z.id} value={z.id}>{z.name}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Grid>
                <Grid size={{ xs: 12, md: 1 }}>
                    <Button variant="outlined" fullWidth
                        onClick={() => { setSearchText(""); setEventFilter("all"); setZoneFilter("all"); }}
                        sx={{ height: '40px' }}
                    >
                        Reset
                    </Button>
                </Grid>
            </Grid>


            <Box sx={{ height: 386, width: '100%' }}>
                <DataGrid
                    rows={filteredTickets}
                    columns={columns}
                    getRowId={(r) => r._id}
                    initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                    pageSizeOptions={[10, 25, 50]}
                    rowHeight={60}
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
                        '& .MuiDataGrid-columnHeader[data-field="_id"] .MuiDataGrid-columnHeaderTitleContainer': {
                            paddingLeft: '8px',
                        },
                    }}
                />
            </Box>

            <Dialog
                open={!!selectedTicket}
                onClose={() => setSelectedTicket(null)}
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle sx={{ pb: 1, borderBottom: '1px solid #eee' }}>
                    Vé điện tử
                </DialogTitle>

                <DialogContent sx={{ p: { xs: 2, md: 3 }, bgcolor: '#f8fafc' }}>
                    {selectedTicket && (
                        <Box>
                            <Box display="flex" flexDirection="column" alignItems="center" bgcolor="white" p={0} borderRadius={2} border="1px dashed #ccc">
                                <Canvas
                                    text={selectedTicket._id}
                                    options={{ margin: 2, scale: 4, width: 180 }}
                                />
                            </Box>

                            <Box mt={2} display="flex" flexDirection="column" gap={1.5}>
                                <Box display="flex" justifyContent="space-between">
                                    <Typography color="text.secondary">Sự kiện:</Typography>
                                    <Typography fontWeight="bold" align="right">{(selectedTicket.event as any)?.name}</Typography>
                                </Box>
                                <Box display="flex" justifyContent="space-between">
                                    <Typography color="text.secondary">Thời gian:</Typography>
                                    <Typography fontWeight="bold">
                                        {format(new Date((selectedTicket.event as any)?.time), "HH:mm dd/MM/yyyy")}
                                    </Typography>
                                </Box>
                                <Box display="flex" justifyContent="space-between">
                                    <Typography color="text.secondary">Khách hàng:</Typography>
                                    <Typography fontWeight="bold">{(selectedTicket.customer as any)?.user?.name}</Typography>
                                </Box>
                                <Box display="flex" justifyContent="space-between" alignItems="center">
                                    <Typography color="text.secondary">Vị trí ghế:</Typography>
                                    <Chip
                                        label={(selectedTicket.eventSeat as any)?.seat?.seatNumber}
                                        color="primary"
                                        size="small"
                                    />
                                </Box>

                            </Box>
                        </Box>
                    )}
                </DialogContent>

                <DialogActions sx={{ borderTop: '1px solid #eee', px: 3, py: 2 }}>
                    <Button onClick={() => setSelectedTicket(null)}>
                        Đóng
                    </Button>
                </DialogActions>
            </Dialog>

        </Box>
    );
}