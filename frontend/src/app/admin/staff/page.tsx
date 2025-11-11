// admin/staff/page.tsx

"use client";

import React, { useState, useEffect, useMemo } from "react";
import Cookies from "js-cookie";
import {
    Box,
    Typography,
    Button,
    TextField,
    CircularProgress,
    Alert,
    IconButton,
    Tooltip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Snackbar,
    List,
    ListItem,
    ListItemText,
    Switch,
    Grid,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    DialogContentText,
    FormGroup,
    FormControlLabel,
    Checkbox,
    Chip
} from "@mui/material";
import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { Edit } from "@mui/icons-material";

// API
import { User, Role } from "@/types/User";
import { getMe, getAllStaff } from "@/api/auth";
import { getAllRoles, updateRolePermissions } from "@/api/roles";
import { updateCustomerStatus } from "@/api/customers";

export default function StaffManagementPage() {
    // Data states
    const [staff, setStaff] = useState<User[]>([]);
    const [roles, setRoles] = useState<Role[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Permission state
    const token = Cookies.get("token");
    const [adminPermissions, setAdminPermissions] = useState<string[]>([]);

    // UI states
    const [snackbar, setSnackbar] = useState<{ open: boolean, message: string, severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' });
    const [searchText, setSearchText] = useState("");

    // Filter states
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [roleFilter, setRoleFilter] = useState<string>("all");

    // Modal states
    const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
    const [selectedRole, setSelectedRole] = useState<Role | null>(null);
    const [currentPermissions, setCurrentPermissions] = useState<string[]>([]);
    const [isSaving, setIsSaving] = useState(false);

    // Memoized permission checks
    const canManageRole = useMemo(() => adminPermissions.includes("MANAGE_ROLE"), [adminPermissions]);
    const canActiveUser = useMemo(() => adminPermissions.includes("ACTIVE_CUSTOMER"), [adminPermissions]);

    // Fetch initial data
    const loadInitialData = async () => {
        if (!token) {
            setError("Bạn không có quyền truy cập trang này.");
            setIsLoading(false);
            return;
        }
        try {
            setIsLoading(true);
            setError(null);

            // Tải song song
            const [meData, staffData, rolesData] = await Promise.all([
                getMe(token),
                getAllStaff(token),
                getAllRoles(token)
            ]);

            setStaff(staffData);
            setRoles(rolesData);

            // Lấy quyền từ role object
            if (meData.user && meData.user.role && typeof meData.user.role === 'object') {
                setAdminPermissions(meData.user.role.permissions || []);
            } else {
                const meRole = rolesData.find(r => r.name === meData.user.role);
                setAdminPermissions(meRole?.permissions || []);
            }

        } catch (err: any) {
            setError("Không thể tải dữ liệu. Vui lòng thử lại sau.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const groupedPermissions = useMemo(() => {
        // 1. Dùng Set để tự động xử lý trùng lặp
        const permissionsSet = new Set<string>();

        // 2. Duyệt qua tất cả các role trong state
        roles.forEach(role => {
            if (role.permissions && Array.isArray(role.permissions)) {
                role.permissions.forEach(permission => {
                    permissionsSet.add(permission);
                });
            }
        });

        // 3. Phân nhóm các quyền
        const allPermissions = Array.from(permissionsSet);
        const groups: Record<string, string[]> = {};

        allPermissions.forEach(permission => {
            const parts = permission.split('_');
            const entity = parts.length > 1 ? parts[parts.length - 1] : 'GENERAL';

            if (!groups[entity]) {
                groups[entity] = [];
            }
            groups[entity].push(permission);
        });

        // 4. Sắp xếp các quyền bên trong mỗi nhóm
        Object.keys(groups).forEach(entity => {
            groups[entity].sort();
        });

        // 5. Sắp xếp các nhóm theo tên (để thứ tự hiển thị nhất quán)
        const sortedGroups: Record<string, string[]> = {};
        Object.keys(groups).sort().forEach(key => {
            sortedGroups[key] = groups[key];
        });

        return sortedGroups;

    }, [roles]);

    useEffect(() => {
        loadInitialData();
    }, [token]);

    // Handlers
    const handleStatusChange = async (userId: string, newStatus: boolean) => {
        if (!token || !canActiveUser) return;

        // Optimistic UI
        setStaff(prev => prev.map(user =>
            user._id === userId ? { ...user, isActive: newStatus } : user
        ));

        try {
            await updateCustomerStatus(userId, newStatus, token);
            setSnackbar({ open: true, message: "Cập nhật trạng thái thành công!", severity: 'success' });
        } catch (err) {
            console.error(err);
            setSnackbar({ open: true, message: "Lỗi! Không thể cập nhật.", severity: 'error' });
            loadInitialData(); // Rollback
        }
    };

    // Mở modal
    const handleEditRoleClick = (user: User) => {
        if (typeof user.role === 'object' && user.role !== null) {
            setSelectedRole(user.role);
            setCurrentPermissions(user.role.permissions || []);
            setIsRoleModalOpen(true);
        } else {
            setSnackbar({ open: true, message: "Lỗi: Không thể lấy thông tin vai trò.", severity: 'error' });
        }
    };

    const handleCloseRoleModal = () => {
        setIsRoleModalOpen(false);
        setSelectedRole(null);
        setCurrentPermissions([]);
    };

    // Xử lý check/uncheck permission
    const handlePermissionChange = (permission: string, isChecked: boolean) => {
        if (isChecked) {
            setCurrentPermissions(prev => [...prev, permission]);
        } else {
            setCurrentPermissions(prev => prev.filter(p => p !== permission));
        }
    };

    // Xử lý lưu quyền
    const handleSavePermissions = async () => {
        if (!token || !canManageRole || !selectedRole) return;

        setIsSaving(true);
        try {
            const updatedRole = await updateRolePermissions(selectedRole._id, currentPermissions, token);

            // Cập nhật state local
            setRoles(prevRoles => prevRoles.map(r => r._id === updatedRole._id ? updatedRole : r));
            setStaff(prevStaff => prevStaff.map(user =>
                (typeof user.role === 'object' && user.role._id === updatedRole._id)
                    ? { ...user, role: updatedRole }
                    : user
            ));

            setSnackbar({ open: true, message: "Cập nhật quyền thành công!", severity: 'success' });
            handleCloseRoleModal();
        } catch (err) {
            console.error(err);
            setSnackbar({ open: true, message: "Lỗi! Không thể cập nhật quyền.", severity: 'error' });
        } finally {
            setIsSaving(false);
        }
    };


    // Filter
    const filteredStaff = useMemo(() => {
        return staff.filter((user) => {
            if (!user) return false;

            // 1. Filter Trạng thái
            if (statusFilter !== "all") {
                const userIsActive = user.isActive || false;
                if (statusFilter === "active" && !userIsActive) return false;
                if (statusFilter === "inactive" && userIsActive) return false;
            }

            // 2. Filter Vai trò
            if (roleFilter !== "all") {
                const userRoleId = (typeof user.role === 'object') ? user.role._id : user.role;
                if (userRoleId !== roleFilter) return false;
            }

            // 3. Filter Search
            const search = searchText.toLowerCase().trim();
            if (search) {
                const nameMatch = user.name?.toLowerCase().includes(search);
                const emailMatch = user.email?.toLowerCase().includes(search);
                const phoneMatch = user.phone?.toLowerCase().includes(search);
                if (!(nameMatch || emailMatch || phoneMatch)) return false;
            }

            return true;
        });
    }, [staff, searchText, statusFilter, roleFilter]);

    // Columns
    const columns: GridColDef[] = [
        {
            field: "name",
            headerName: "Tên Tài Khoản",
            flex: 1,
            minWidth: 180,
            renderCell: (params) => <Typography fontWeight="medium" sx={{ pl: 1 }}>{params.row.name}</Typography>
        },
        {
            field: "email",
            headerName: "Email",
            flex: 1,
            minWidth: 200,
            renderCell: (params) => <Typography>{params.row.email}</Typography>
        },
        {
            field: "phone",
            headerName: "Số Điện Thoại",
            width: 150,
            align: 'center',
            headerAlign: 'center',
            renderCell: (params) => <Typography>{params.row.phone || "N/A"}</Typography>
        },
        {
            field: "role",
            headerName: "Vai trò",
            width: 150,
            align: 'center',
            headerAlign: 'center',
            renderCell: (params) => (
                <Chip
                    label={(typeof params.row.role === 'object') ? params.row.role.name : "N/A"}
                    size="small"
                    color="primary"
                />
            )
        },
        {
            field: "isActive",
            headerName: "Trạng thái",
            width: 120,
            align: 'center',
            headerAlign: 'center',
            renderCell: (params: GridRenderCellParams) => (
                <Tooltip title={canActiveUser ? (params.row.isActive ? "Đang hoạt động" : "Bị vô hiệu hóa") : "Không có quyền"}>
                    <span>
                        <Switch
                            checked={params.row.isActive || false}
                            onChange={(e) => handleStatusChange(params.row._id, e.target.checked)}
                            disabled={!canActiveUser || !params.row._id}
                            color="primary"
                        />
                    </span>
                </Tooltip>
            )
        },
        {
            field: "actions",
            headerName: "Hành Động",
            minWidth: 120,
            sortable: false,
            align: "center",
            headerAlign: "center",
            renderCell: (params: GridRenderCellParams) => (
                <Tooltip title="Xem chi tiết & Cập nhật Quyền">
                    <span>
                        <IconButton
                            onClick={() => handleEditRoleClick(params.row as User)}
                            disabled={!canManageRole}
                        >
                            <Edit fontSize="small" />
                        </IconButton>
                    </span>
                </Tooltip>
            ),
        },
    ];

    if (isLoading) {
        return <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh" }}><CircularProgress /></Box>;
    }

    if (error) {
        return <Alert severity="error" sx={{ m: 4 }}>{error}</Alert>;
    }

    return (
        <div>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                <Typography variant="h5" component="h1" fontWeight="bold">
                    QUẢN LÝ NHÂN VIÊN
                </Typography>
            </Box>

            {/* Toolbar với Filter */}
            <Box sx={{ mb: 2 }}>
                <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 5 }}>
                        <TextField
                            label="Tìm kiếm nhân viên (tên, email, SĐT)..."
                            variant="outlined"
                            size="small"
                            fullWidth
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                        />
                    </Grid>
                    <Grid size={{ xs: 6, md: 3 }}>
                        <FormControl fullWidth size="small">
                            <InputLabel>Vai trò</InputLabel>
                            <Select
                                value={roleFilter}
                                label="Vai trò"
                                onChange={(e) => setRoleFilter(e.target.value)}
                            >
                                <MenuItem value={"all"}>Tất cả vai trò</MenuItem>
                                {roles.map(role => (
                                    <MenuItem key={role._id} value={role._id}>{role.name}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid size={{ xs: 6, md: 3 }}>
                        <FormControl fullWidth size="small">
                            <InputLabel>Trạng thái</InputLabel>
                            <Select
                                value={statusFilter}
                                label="Trạng thái"
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <MenuItem value={"all"}>Tất cả trạng thái</MenuItem>
                                <MenuItem value={"active"}>Đang hoạt động</MenuItem>
                                <MenuItem value={"inactive"}>Bị vô hiệu hóa</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                </Grid>
            </Box>

            {/* DataGrid */}
            <Box sx={{ height: 386, width: "100%" }}>
                <DataGrid
                    rows={filteredStaff}
                    columns={columns}
                    getRowId={(row) => row._id}
                    initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                    pageSizeOptions={[10, 25, 50]}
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
                        '& .MuiDataGrid-columnHeader[data-field="name"] .MuiDataGrid-columnHeaderTitleContainer': {
                            paddingLeft: '8px',
                        },
                    }}
                />
            </Box>

            {/* Role Permissions Modal */}
            <Dialog open={isRoleModalOpen} onClose={handleCloseRoleModal} fullWidth maxWidth="sm">
                <DialogTitle>
                    Cập nhật quyền cho vai trò:
                    <Chip label={selectedRole?.name} color="primary" sx={{ ml: 1 }} />
                </DialogTitle>
                <DialogContent dividers>
                    <DialogContentText sx={{ mb: 2 }}>
                        Chọn các quyền mà vai trò này được phép thực hiện.
                    </DialogContentText>
                    <FormGroup>
                        <Grid container spacing={1} size={12}>
                            {Object.keys(groupedPermissions).map(entityName => (
                                <Box
                                    key={entityName}
                                    sx={{
                                        mb: 2.5,
                                        p: 2,
                                        border: '1px solid',
                                        borderColor: 'divider',
                                        borderRadius: 2
                                    }}
                                >
                                    <Typography
                                        variant="subtitle2"
                                        fontWeight="bold"
                                        sx={{ mb: 1.5, textTransform: 'uppercase', color: 'text.secondary' }}
                                    >
                                        Quản lý {entityName.toLowerCase()} {/* Ví dụ: Quản lý customer */}
                                    </Typography>
                                    <Grid container spacing={0.5} size={12}>
                                        {/* Map qua các quyền (permission) trong nhóm đó */}
                                        {groupedPermissions[entityName].map(permission => (
                                            <Grid size={{ xs: 12, sm: 6 }} key={permission}>
                                                <FormControlLabel
                                                    control={
                                                        <Checkbox
                                                            checked={currentPermissions.includes(permission)}
                                                            onChange={(e) => handlePermissionChange(permission, e.target.checked)}
                                                            size="small"
                                                        />
                                                    }
                                                    label={permission}
                                                    sx={{ m: 0 }}
                                                />
                                            </Grid>
                                        ))}
                                    </Grid>
                                </Box>
                            ))}
                        </Grid>
                    </FormGroup>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseRoleModal} disabled={isSaving}>Hủy</Button>
                    <Button
                        onClick={handleSavePermissions}
                        variant="contained"
                        disabled={isSaving || !canManageRole}
                    >
                        {isSaving ? <CircularProgress size={24} /> : "Lưu thay đổi"}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Snackbar */}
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