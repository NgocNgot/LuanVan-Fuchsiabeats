"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import Cookies from "js-cookie";
import {
    Box,
    Typography,
    Button,
    TextField,
    CircularProgress,
    Alert,
    Switch,
    IconButton,
    Tooltip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Snackbar,
    Grid,
} from "@mui/material";
import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import {
    AddCircleOutline,
    Edit,
    Delete,
    Visibility,
    Map,
} from "@mui/icons-material";
import { fetchEvents, deleteEvent, createEvent, updateEvent } from "@/api/events";
import EventFormModal from "./EventFormModal";
import { fetchStages } from "@/api/stages";
import { Event } from "@/types/Event";
import { Stage } from "@/types/Stage";

// Helper
const formatDate = (dateString: string | Date) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
}

export default function EventManagementPage() {
    // Data and loading states
    const [events, setEvents] = useState<Event[]>([]);
    const [stages, setStages] = useState<Stage[]>([]); // Dùng cho modal
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const token = Cookies.get("token");
    const hasPermission = !!token; // Đơn giản hóa quyền (nên dùng logic chi tiết hơn)

    // UI states
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
    const [snackbar, setSnackbar] = useState<{ open: boolean, message: string, severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' });

    // Filtering states
    const [searchText, setSearchText] = useState("");
    const [filterStatus, setFilterStatus] = useState<"all" | "published" | "draft">("all");
    const [filterEventType, setFilterEventType] = useState<string>("all");
    const [filterCity, setFilterCity] = useState<string>("");
    const [filterMonth, setFilterMonth] = useState<string>("");
    // Open modal states
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingEvent, setEditingEvent] = useState<Event | null>(null);

    // Fetch initial data
    const loadInitialData = async () => {
        try {
            setIsLoading(true);
            setError(null);
            // Gọi API fetchEvents và fetchStages
            const [eventsData, stagesData] = await Promise.all([
                fetchEvents(), // Giả định fetchEvents() không filter sẽ lấy tất cả
                fetchStages()
            ]);
            setEvents(eventsData);
            setStages(stagesData);
        } catch (err: any) {
            setError("Không thể tải dữ liệu. Vui lòng thử lại sau.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadInitialData();
    }, []);

    // Handlers
    const handleTogglePublish = async (id: string, newStatus: boolean) => {
        if (!token) {
            setSnackbar({ open: true, message: "Yêu cầu xác thực. Vui lòng đăng nhập lại.", severity: 'error' });
            return;
        }
        const originalEvents = [...events];
        setEvents(events.map((e) => e._id === id ? { ...e, isPublished: newStatus } : e));
        try {
            await updateEvent(id, { isPublished: newStatus }, token);
            setSnackbar({ open: true, message: "Cập nhật trạng thái thành công!", severity: 'success' });
        } catch (err) {
            setEvents(originalEvents);
            setSnackbar({ open: true, message: "Cập nhật thất bại. Vui lòng thử lại.", severity: 'error' });
        }
    };

    const handleDeleteClick = (id: string) => {
        setSelectedEventId(id);
        setDeleteConfirmOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!selectedEventId || !token) {
            setSnackbar({ open: true, message: "Yêu cầu xác thực. Vui lòng đăng nhập lại.", severity: 'error' });
            return;
        }
        try {
            await deleteEvent(selectedEventId, token);
            setEvents(events.filter((e) => e._id !== selectedEventId));
            setSnackbar({ open: true, message: "Xóa sự kiện thành công!", severity: 'success' });
        } catch (err: any) {
            setSnackbar({ open: true, message: err.message || "Xóa sự kiện thất bại.", severity: 'error' });
        } finally {
            setDeleteConfirmOpen(false);
            setSelectedEventId(null);
        }
    };

    const handleAddNewClick = () => {
        setEditingEvent(null);
        setIsModalOpen(true);
    };

    const handleEditClick = (event: Event) => {
        setEditingEvent(event);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingEvent(null);
    };

    const handleSaveEvent = async (formData: Partial<Event>) => {
        if (!token) {
            setSnackbar({ open: true, message: "Hết hạn phiên. Vui lòng đăng nhập lại.", severity: 'error' });
            return;
        }

        try {
            if (editingEvent) {
                await updateEvent(editingEvent._id, formData, token);
                setSnackbar({ open: true, message: "Cập nhật sự kiện thành công!", severity: 'success' });
            } else {
                await createEvent(formData, token);
                setSnackbar({ open: true, message: "Thêm sự kiện thành công!", severity: 'success' });
            }
            loadInitialData(); // Tải lại dữ liệu
            handleCloseModal();
        } catch (err: any) {
            console.log(err);
            setSnackbar({ open: true, message: err.message || "Lưu thất bại. Vui lòng thử lại.", severity: 'error' });
            handleCloseModal(); // Đóng modal ngay cả khi lỗi
        }
    };

    // Logic filter events (Client-side)
    const filteredEvents = useMemo(() => {
        return events.filter((event) => {
            const matchesStatus =
                filterStatus === 'all' ||
                (filterStatus === 'published' && event.isPublished) ||
                (filterStatus === 'draft' && !event.isPublished);

            const matchesSearch = event.name.toLowerCase().includes(searchText.toLowerCase());
            const matchesEventType = filterEventType === 'all' || event.eventType === filterEventType;
            const matchesCity = !filterCity || event.place?.city.toLowerCase().includes(filterCity.toLowerCase());

            let matchesDate = true;
            if (filterMonth) {
                if (!event.time) {
                    matchesDate = false;
                } else {
                    const eventDate = new Date(event.time);
                    // Lấy YYYY-MM từ event để so sánh với filterMonth (dạng YYYY-MM)
                    const eventMonthStr = `${eventDate.getFullYear()}-${String(eventDate.getMonth() + 1).padStart(2, '0')}`;
                    matchesDate = eventMonthStr === filterMonth;
                }
            }
            return matchesStatus && matchesSearch && matchesEventType && matchesCity && matchesDate;
        });
    }, [events, searchText, filterStatus, filterEventType, filterCity, filterMonth]);

    // Columns for DataGrid
    const columns: GridColDef[] = [
        {
            field: "image",
            headerName: "Ảnh",
            width: 80,
            sortable: false,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params: GridRenderCellParams) => (
                <Image
                    src={
                        params.value ||
                        ""
                    }
                    alt={params.row.name}
                    width={50}
                    height={50}
                    style={{ borderRadius: '4px', objectFit: 'cover' }}
                />
            ),
        },
        {
            field: "name", headerName: "Tên Sự Kiện", flex: 1.5, minWidth: 240, headerAlign: "left",
            align: "left",
        },
        {
            field: "time",
            headerName: "Ngày diễn ra",
            minWidth: 120,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params: GridRenderCellParams) => formatDate(params.value)
        },
        {
            field: "city",
            headerName: "Thành phố",
            sortable: false,
            minWidth: 160,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params: GridRenderCellParams) => (
                <>{params.row?.place?.city || 'N/A'}</>
            ),
        },
        {
            field: "eventType",
            headerName: "Loại",
            width: 120,
            headerAlign: 'center',
            align: 'center'
        },
        {
            field: "isPublished",
            headerName: "Trạng thái",
            minWidth: 100,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params: GridRenderCellParams) => (
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <Switch
                        checked={!!params.value}
                        onChange={(e) => handleTogglePublish(params.row._id, e.target.checked)}
                        color="primary"
                        disabled={!hasPermission}
                    />
                </Box>
            ),
        },
        {
            field: "actions",
            headerName: "Hành Động",
            minWidth: 170,
            sortable: false,
            align: "center",
            headerAlign: "center",
            renderCell: (params: GridRenderCellParams) => (
                <Box>
                    <Tooltip title="Xem chi tiết">
                        <IconButton component={Link} href={`/event/${params.row.slug}`} target="_blank">
                            <Visibility fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Stage & Zone">
                        <span>
                            <IconButton
                                component={Link}
                                href={`/admin/events/${params.row._id}/zones`}
                                color="info"
                                disabled={!params.row.stage} // Disable nếu Event chưa có Stage
                            >
                                <Map fontSize="small" />
                            </IconButton>
                        </span>
                    </Tooltip>
                    <Tooltip title="Chỉnh sửa">
                        <IconButton onClick={() => handleEditClick(params.row as Event)} disabled={!hasPermission}>
                            <Edit fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Xóa">
                        <IconButton onClick={() => handleDeleteClick(params.row._id)} color="error" disabled={!hasPermission}>
                            <Delete fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Box>
            ),
        },
    ];

    if (isLoading) {
        return (
            <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh" }}>
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return <Alert severity="error" sx={{ m: 4 }}>{error}</Alert>;
    }

    return (
        <div>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                <Typography variant="h5" component="h1" fontWeight="bold">
                    QUẢN LÝ SỰ KIỆN
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<AddCircleOutline />}
                    onClick={handleAddNewClick}
                    disabled={!hasPermission}
                >
                    Thêm Sự Kiện
                </Button>
            </Box>

            {/* Toolbar */}
            <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid size={3}>
                    <TextField
                        label="Tìm kiếm sự kiện..."
                        variant="outlined"
                        size="small"
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        fullWidth
                    />
                </Grid>

                <Grid size={2}>
                    <TextField
                        label="Thành phố"
                        variant="outlined"
                        size="small"
                        value={filterCity}
                        onChange={(e) => setFilterCity(e.target.value)}
                        fullWidth
                    />
                </Grid>

                <Grid size={2}>
                    <FormControl size="small" fullWidth>
                        <InputLabel>Loại sự kiện</InputLabel>
                        <Select value={filterEventType} label="Loại sự kiện" onChange={(e) => setFilterEventType(e.target.value as any)}>
                            <MenuItem value="all">Tất cả</MenuItem>
                            <MenuItem value="Concert">Concert</MenuItem>
                            <MenuItem value="Đêm nhạc">Đêm nhạc</MenuItem>
                            <MenuItem value="Fanmeeting">Fan Meeting</MenuItem>
                            <MenuItem value="Fansite">Fansite</MenuItem>
                            <MenuItem value="Kịch">Kịch</MenuItem>
                            <MenuItem value="Lễ hội">Lễ hội</MenuItem>
                        </Select>
                    </FormControl>
                </Grid>
                <Grid size={2}>
                    <FormControl fullWidth size="small">
                        <InputLabel>Trạng thái</InputLabel>
                        <Select value={filterStatus} label="Trạng thái" onChange={(e) => setFilterStatus(e.target.value as any)}>
                            <MenuItem value="all">Tất cả</MenuItem>
                            <MenuItem value="published">Đang mở bán</MenuItem>
                            <MenuItem value="draft">Bản Nháp</MenuItem>
                        </Select>
                    </FormControl>
                </Grid>
                <Grid size={2}>
                    <TextField
                        label="Lọc theo tháng"
                        type="month"
                        size="small"
                        value={filterMonth}
                        onChange={(e) => setFilterMonth(e.target.value)}
                        InputLabelProps={{ shrink: true }}
                        fullWidth
                    />
                </Grid>
                <Grid size={1}>
                    <Button
                        variant="outlined"
                        color="primary"
                        onClick={() => {
                            setSearchText("");
                            setFilterCity("");
                            setFilterEventType("all");
                            setFilterStatus("all");
                            setFilterMonth("");
                        }}
                        fullWidth
                        sx={{
                            height: "40px",
                        }}
                    >
                        Reset
                    </Button>
                </Grid>
            </Grid>

            {/* Data Grid */}
            <Box sx={{ height: 386, width: "100%" }}>
                <DataGrid
                    rows={filteredEvents}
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

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
                <DialogTitle>Xác nhận xoá sự kiện?</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Hành động này không thể hoàn tác. Bạn có chắc chắn muốn xoá vĩnh viễn sự kiện này không?
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteConfirmOpen(false)}>Hủy</Button>
                    <Button onClick={handleDeleteConfirm} color="error" autoFocus disabled={!hasPermission}>
                        Xác Nhận Xóa
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Event Form Modal */}
            <EventFormModal
                open={isModalOpen}
                onClose={handleCloseModal}
                onSave={handleSaveEvent}
                eventToEdit={editingEvent}
                stages={stages} // Truyền danh sách stages vào modal
            />

            {/* Snackbar for notifications */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: '100%' }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </div >
    );
}