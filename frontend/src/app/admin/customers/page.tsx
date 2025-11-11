// admin/customers/page.tsx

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
    Chip
} from "@mui/material";
import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { Contacts, ReceiptLong } from "@mui/icons-material";

// API
import { Customer } from "@/types/Customer";
import { Address } from "@/types/Address";
import { getAllCustomers, updateCustomerStatus } from "@/api/customers";
import { getAddressesByCustomerId } from "@/api/addresses";

export default function CustomerManagementPage() {
    // Data states
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Permission state
    const token = Cookies.get("token");
    // UI states
    const [snackbar, setSnackbar] = useState<{ open: boolean, message: string, severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' });
    const [searchText, setSearchText] = useState("");

    // Modal states
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [viewingCustomer, setViewingCustomer] = useState<Customer | null>(null);
    const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
    const [customerAddresses, setCustomerAddresses] = useState<Address[]>([]);
    const [isLoadingAddresses, setIsLoadingAddresses] = useState(false);

    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [genderFilter, setGenderFilter] = useState<string>("all");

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
            const customersData = await getAllCustomers(token);
            setCustomers(customersData);
        } catch (err: any) {
            setError("Không thể tải dữ liệu khách hàng. Vui lòng thử lại sau.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadInitialData();
    }, [token]);

    // View Order not config finnal
    const handleViewOrderClick = (customer: Customer) => {
        setViewingCustomer(customer);
        setIsDetailModalOpen(true);
    };
    const handleCloseOrderModal = () => {
        setIsDetailModalOpen(false);
        setViewingCustomer(null);
    };
    // View address
    const handleViewAddressClick = async (customer: Customer) => {
        if (!token) return;
        setIsAddressModalOpen(true);
        setViewingCustomer(customer);
        setIsLoadingAddresses(true);
        setCustomerAddresses([]);

        try {
            // customer.id chính là customerId
            const addresses = await getAddressesByCustomerId(customer.id, token);
            setCustomerAddresses(addresses);
        } catch (err) {
            console.error(err);
            setSnackbar({ open: true, message: "Lỗi! Không thể tải địa chỉ.", severity: 'error' });
        } finally {
            setIsLoadingAddresses(false);
        }
    };
    const handleCloseAddressModal = () => {
        setIsAddressModalOpen(false);
        setViewingCustomer(null);
        setCustomerAddresses([]);
    };

    const handleStatusChange = async (userId: string, newStatus: boolean) => {
        if (!token) return;
        setCustomers(prev => prev.map(cust => {
            if (cust.user._id === userId) {
                const updatedUser = { ...cust.user, isActive: newStatus };
                return { ...cust, user: updatedUser };
            }
            return cust;
        }));

        try {
            await updateCustomerStatus(userId, newStatus, token);
            setSnackbar({ open: true, message: "Cập nhật trạng thái thành công!", severity: 'success' });
        } catch (err) {
            console.error(err);
            setSnackbar({ open: true, message: "Lỗi! Không thể cập nhật.", severity: 'error' });
            loadInitialData();
        }
    };

    // Filter customers
    const filteredCustomers = useMemo(() => {
        return customers.filter((customer) => {
            const user = customer.user;
            if (!user) return false;

            if (statusFilter !== "all") {
                const userIsActive = user.isActive || false;
                if (statusFilter === "active" && !userIsActive) return false;
                if (statusFilter === "inactive" && userIsActive) return false;
            }
            if (genderFilter !== "all") {
                const userGender = user.gender || "N/A";
                if (genderFilter === "N/A" && userGender !== "N/A") return false;
                if (genderFilter !== "N/A" && userGender !== genderFilter) return false;
            }

            const search = searchText.toLowerCase();
            if (search) {
                const nameMatch = user.name?.toLowerCase().includes(search);
                const emailMatch = user.email?.toLowerCase().includes(search);
                const phoneMatch = user.phone?.toLowerCase().includes(search);
                if (!(nameMatch || emailMatch || phoneMatch)) return false;
            }
            return true;
        });
    }, [customers, searchText, statusFilter, genderFilter]);

    // Columns cho DataGrid
    const columns: GridColDef[] = [
        {
            field: "name",
            headerName: "Tên Khách Hàng",
            width: 160,
            headerAlign: "left",
            align: "left",
            renderCell: (params: GridRenderCellParams) => (
                <Typography sx={{ pl: 1 }}>{params.row.user?.name}</Typography>
            )
        },
        {
            field: "email",
            headerName: "Email",
            flex: 1,
            minWidth: 200,
            headerAlign: "left",
            align: "left",
            renderCell: (params: GridRenderCellParams) => (
                <Typography>{params.row.user?.email}</Typography>
            )
        },
        {
            field: "gender",
            headerName: "Giới tính",
            width: 100,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params: GridRenderCellParams) => {
                const gender = params.row.user?.gender;
                const displayGender = gender === "Male" ? "Nam" : (gender === "Female" ? "Nữ" : (gender === "Other" ? "Khác" : "N/A"));
                return <Typography>{displayGender}</Typography>
            }
        },
        {
            field: "phone",
            headerName: "Số Điện Thoại",
            width: 140,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params: GridRenderCellParams) => (
                <Typography>{params.row.user?.phone}</Typography>
            )
        },
        {
            field: "createdAt",
            headerName: "Ngày Tham Gia",
            width: 140,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params: GridRenderCellParams) => (
                <Typography>
                    {new Date(params.value).toLocaleDateString("vi-VN")}
                </Typography>
            ),
        },
        {
            field: "isActive",
            headerName: "Trạng thái",
            width: 100,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params: GridRenderCellParams) => (
                <Tooltip title={(params.row.user?.isActive ? "Đang hoạt động" : "Bị vô hiệu hóa")}>
                    <Box>
                        <Switch
                            checked={params.row.user?.isActive || false}
                            onChange={(e) => handleStatusChange(params.row.user._id, e.target.checked)}
                            disabled={!params.row.user?._id}
                            color="primary"
                        />
                    </Box>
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
                <Box>
                    <Tooltip title="Xem địa chỉ">
                        <IconButton onClick={() => handleViewAddressClick(params.row as Customer)}>
                            <Contacts fontSize="small" />
                        </IconButton>
                    </Tooltip>

                    <Tooltip title="Xem đơn hàng">
                        <IconButton onClick={() => handleViewOrderClick(params.row as Customer)}>
                            <ReceiptLong fontSize="small" />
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
    const userDetails = viewingCustomer?.user;

    return (
        <div>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                <Typography variant="h5" component="h1" fontWeight="bold">
                    QUẢN LÝ KHÁCH HÀNG
                </Typography>
            </Box>

            {/* Toolbar */}
            <Box sx={{ mb: 2 }}>
                <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 5 }}>
                        <TextField
                            label="Tìm kiếm khách hàng (tên, email, SĐT)..."
                            variant="outlined"
                            size="small"
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            fullWidth
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 3 }}>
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
                    <Grid size={{ xs: 12, md: 3 }}>
                        <FormControl fullWidth size="small">
                            <InputLabel>Giới tính</InputLabel>
                            <Select
                                value={genderFilter}
                                label="Giới tính"
                                onChange={(e) => setGenderFilter(e.target.value)}
                            >
                                <MenuItem value={"all"}>Tất cả giới tính</MenuItem>
                                <MenuItem value={"Male"}>Nam</MenuItem>
                                <MenuItem value={"Female"}>Nữ</MenuItem>
                                <MenuItem value={"Other"}>Khác</MenuItem>
                                <MenuItem value={"N/A"}>Chưa cập nhật</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid size={1}>
                        <Button
                            variant="outlined"
                            color="primary"
                            onClick={() => {
                                setSearchText("");
                                setGenderFilter("all");
                                setStatusFilter("all");
                            }}
                            fullWidth
                            sx={{ height: "40px" }}
                        >
                            Reset
                        </Button>
                    </Grid>

                </Grid>

            </Box>

            {/* DataGrid */}
            <Box sx={{ height: 386, width: "100%" }}>
                <DataGrid
                    rows={filteredCustomers}
                    columns={columns}
                    getRowId={(row) => row.id}
                    initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                    pageSizeOptions={[10, 25, 50]}
                    sx={{
                        '& .MuiDataGrid-cell:focus-within, & .MuiDataGrid-cell:focus': {
                            outline: 'none !important',
                        },
                        '& .MuiDataGrid-columnHeader:focus-within, & .MuiDataGrid-columnHeader:focus': {
                            outline: 'none !important',
                        },
                        '& .MuiDataGrid-cell': { display: 'flex', alignItems: 'center' },
                        '& .MuiDataGrid-cell:not(.MuiDataGrid-cell--textLeft)': { justifyContent: 'center' },
                        '& .MuiDataGrid-columnHeader[data-field="name"] .MuiDataGrid-columnHeaderTitleContainer': { paddingLeft: '8px' },
                    }}
                />
            </Box>

            <Dialog open={isAddressModalOpen} onClose={handleCloseAddressModal} fullWidth maxWidth="sm">
                <DialogTitle>Địa chỉ của: {viewingCustomer?.user?.name}</DialogTitle>
                <DialogContent dividers> {/* Thêm dividers để tách biệt nội dung */}
                    {isLoadingAddresses ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', my: 3 }}>
                            <CircularProgress />
                        </Box>
                    ) : customerAddresses.length > 0 ? (
                        <List>
                            {customerAddresses.map((addr) => (
                                <ListItem
                                    key={addr._id}
                                    divider
                                    sx={{
                                        alignItems: 'flex-start',
                                        mb: 1,
                                        p: 2,
                                        bgcolor: addr.isDefault ? 'action.hover' : 'transparent',
                                        borderRadius: 2
                                    }}
                                >
                                    <ListItemText
                                        primary={
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                                                <Typography component="span" variant="body1" fontWeight="bold">
                                                    {addr.fullName} | {addr.phone}
                                                </Typography>
                                                {addr.isDefault && (
                                                    <Chip label="Mặc định" color="primary" size="small" />
                                                )}
                                            </Box>
                                        }
                                        secondary={
                                            <Typography component="span" variant="body2" color="text.secondary">
                                                {`${addr.street}, ${addr.ward}, ${addr.city}`}
                                            </Typography>
                                        }
                                    />
                                </ListItem>
                            ))}
                        </List>
                    ) : (
                        <Typography sx={{ mt: 2, textAlign: 'center' }}>
                            Khách hàng này chưa có địa chỉ nào.
                        </Typography>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseAddressModal}>Đóng</Button>
                </DialogActions>
            </Dialog>

            {/* View Order Modal */}
            <Dialog open={isDetailModalOpen} onClose={handleCloseOrderModal} fullWidth maxWidth="sm">
                <DialogTitle>Chi tiết khách hàng: {userDetails?.name}</DialogTitle>
                <DialogContent>
                    {userDetails ? (
                        <List>
                            <ListItem>
                                <ListItemText primary="Email" secondary={userDetails.email} />
                            </ListItem>
                            <ListItem>
                                <ListItemText primary="Số điện thoại" secondary={userDetails.phone || "Chưa cập nhật"} />
                            </ListItem>
                            <ListItem>
                                <ListItemText primary="Giới tính" secondary={userDetails.gender || "Chưa cập nhật"} />
                            </ListItem>
                            <ListItem>
                                <ListItemText primary="Ngày sinh" secondary={userDetails.birthdate ? new Date(userDetails.birthdate).toLocaleDateString("vi-VN") : "Chưa cập nhật"} />
                            </ListItem>
                            <ListItem>
                                <ListItemText primary="Nguồn tài khoản" secondary={userDetails.provider === 'google' ? "Google" : "Local"} />
                            </ListItem>
                            <ListItem>
                                <ListItemText primary="Trạng thái" secondary={userDetails.isActive ? "Đang hoạt động" : "Bị vô hiệu hóa"} />
                            </ListItem>
                        </List>
                    ) : (
                        <Typography sx={{ mt: 2 }}>Không có thông tin chi tiết.</Typography>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseOrderModal}>Đóng</Button>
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