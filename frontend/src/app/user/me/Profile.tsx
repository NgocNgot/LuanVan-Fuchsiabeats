"use client";

import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { useAuth } from "@/context/AuthContext";
import { getCurrentUser, updateUserProfile } from "@/api/auth";
import type { User } from "@/types/User";
import {
    CircularProgress, Typography, Grid, TextField, Button,
    MenuItem, Snackbar, Alert, Collapse
} from "@mui/material";

export default function Profile() {
    const { user: authUser, isLoading: authLoading } = useAuth();
    const [fullUser, setFullUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [showPasswordFields, setShowPasswordFields] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        birthdate: "",
        gender: "",
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
    });

    const [phoneError, setPhoneError] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: "success" | "error" }>({
        open: false, message: "", severity: "success"
    });

    useEffect(() => {
        const fetchUserData = async () => {
            const token = Cookies.get("token");
            if (token) {
                try {
                    const res = await getCurrentUser(token);
                    setFullUser(res.user);
                    setFormData({
                        name: res.user.name || "",
                        phone: res.user.phone || "",
                        birthdate: res.user.birthdate ? new Date(res.user.birthdate).toISOString().split('T')[0] : "",
                        gender: res.user.gender || "",
                    });
                } catch (error) {
                    console.error("Failed to fetch user data:", error);
                } finally {
                    setIsLoading(false);
                }
            } else {
                setIsLoading(false);
            }
        };
        if (!authLoading) { fetchUserData(); }
    }, [authLoading]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | { name?: string; value: unknown }>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name!]: value }));
        if (name === "phone") {
            const phoneValue = value as string;
            const phoneRegex = /^0\d{9}$/;
            if (!phoneRegex.test(phoneValue)) {
                setPhoneError("Số điện thoại không hợp lệ");
            } else {
                setPhoneError("");
            }
        }
    };

    const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (phoneError) return;

        setIsSaving(true);
        const token = Cookies.get("token");
        if (!token) {
            setSnackbar({ open: true, message: "Phiên đăng nhập hết hạn.", severity: "error" });
            setIsSaving(false);
            return;
        }

        try {
            const payload = { ...formData, ...passwordData };
            if (!payload.newPassword) {
                delete (payload as any).currentPassword;
                delete (payload as any).newPassword;
            }

            const res = await updateUserProfile(token, payload);
            setFullUser(res.user);
            setSnackbar({ open: true, message: res.message, severity: "success" });
            setPasswordData({ currentPassword: "", newPassword: "" });
            setShowPasswordFields(false);
        } catch (error: any) {
            setSnackbar({ open: true, message: error.response?.data?.message || "Có lỗi xảy ra", severity: "error" });
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading || authLoading) {
        return <div className="flex justify-center items-center h-full"><CircularProgress /></div>;
    }

    if (!fullUser) {
        return <Typography>Không thể tải thông tin người dùng.</Typography>;
    }

    return (
        <div className="pt-2">
            <Typography variant="h5" component="h1" gutterBottom fontWeight="bold" color="text.primary">
                Hồ sơ của tôi
            </Typography>

            <form onSubmit={handleSubmit} className="p-6 py-8 rounded-xl shadow-md space-y-6">
                <Grid container spacing={4}>
                    <Grid size={{ xs: 12, md: 4 }}>
                        <TextField
                            label="Họ và tên"
                            fullWidth
                            size="small"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            InputProps={{ sx: { borderRadius: "8px" } }}
                            sx={{
                                "& .MuiOutlinedInput-root": {
                                    "&.Mui-focused fieldset": { borderColor: "#c26c85" },
                                },
                                "& .MuiInputLabel-root.Mui-focused": { color: "#c26c85" },
                            }}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 4 }}>
                        <TextField
                            fullWidth
                            label="Ngày sinh"
                            name="birthdate"
                            size="small"
                            type="date"
                            value={formData.birthdate}
                            onChange={handleChange}
                            InputLabelProps={{ shrink: true }}
                            InputProps={{ sx: { borderRadius: "8px" } }}
                            sx={{
                                "& .MuiOutlinedInput-root": {
                                    "&.Mui-focused fieldset": { borderColor: "#c26c85" },
                                },
                                "& .MuiInputLabel-root.Mui-focused": { color: "#c26c85" },
                            }}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 4 }}>
                        <TextField
                            fullWidth
                            label="Số điện thoại"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            size="small"
                            error={!!phoneError}
                            helperText={phoneError}
                            InputProps={{ sx: { borderRadius: "8px" } }}
                            sx={{
                                "& .MuiOutlinedInput-root": {
                                    "&.Mui-focused fieldset": { borderColor: "#c26c85" },
                                },
                                "& .MuiInputLabel-root.Mui-focused": { color: "#c26c85" },
                            }}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 4 }}>
                        <TextField
                            fullWidth
                            disabled
                            label="Email"
                            name="email"
                            size="small"
                            value={fullUser.email}
                            InputProps={{ sx: { borderRadius: "8px" } }}
                            sx={{
                                "& .MuiOutlinedInput-root": {
                                    "&.Mui-focused fieldset": { borderColor: "#c26c85" },
                                },
                                "& .MuiInputLabel-root.Mui-focused": { color: "#c26c85" },
                            }}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, md: 4 }}>
                        <TextField
                            select
                            label="Giới tính"
                            fullWidth
                            size="small"
                            name="gender"
                            value={formData.gender}
                            onChange={handleChange as any}
                            InputProps={{ sx: { borderRadius: "8px" } }}
                            sx={{
                                "& .MuiOutlinedInput-root": {
                                    "&.Mui-focused fieldset": { borderColor: "#c26c85" },
                                },
                                "& .MuiInputLabel-root.Mui-focused": { color: "#c26c85" },
                            }}
                        >
                            <MenuItem value="Male">Nam</MenuItem>
                            <MenuItem value="Female">Nữ</MenuItem>
                            <MenuItem value="Other">Khác</MenuItem>
                        </TextField>
                    </Grid>

                    <Grid size={{ xs: 12, md: 4 }}>
                        <Typography
                            variant="body2"
                            sx={{
                                cursor: "pointer",
                                color: "#c26c85",
                                textDecoration: "underline",
                                mt: 2,
                            }}
                            onClick={() => setShowPasswordFields(prev => !prev)}
                        >
                            Thay đổi mật khẩu
                        </Typography>
                    </Grid>
                </Grid>


                {/* Ẩn/hiện phần mật khẩu */}
                <Collapse in={showPasswordFields} timeout="auto" unmountOnExit>
                    <Grid container spacing={3} alignItems="center">
                        <Grid size={{ xs: 12, md: 4 }}>
                            <TextField
                                fullWidth
                                type="password"
                                label="Mật khẩu hiện tại"
                                name="currentPassword"
                                value={passwordData.currentPassword}
                                onChange={handlePasswordChange}
                                size="small"
                                InputProps={{ sx: { borderRadius: "8px" } }}
                                sx={{
                                    "& .MuiOutlinedInput-root": {
                                        "&.Mui-focused fieldset": { borderColor: "#c26c85" },
                                    },
                                    "& .MuiInputLabel-root.Mui-focused": { color: "#c26c85" },
                                }}
                            />
                        </Grid>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <TextField
                                fullWidth
                                type="password"
                                label="Mật khẩu mới"
                                name="newPassword"
                                value={passwordData.newPassword}
                                onChange={handlePasswordChange}
                                size="small"
                                InputProps={{ sx: { borderRadius: "8px" } }}
                                sx={{
                                    "& .MuiOutlinedInput-root": {
                                        "&.Mui-focused fieldset": { borderColor: "#c26c85" },
                                    },
                                    "& .MuiInputLabel-root.Mui-focused": { color: "#c26c85" },
                                }}
                            />
                        </Grid>
                    </Grid>
                </Collapse>

                {/* Nhóm nút cuối */}
                <Grid container spacing={2} justifyContent="flex-end">
                    <Grid>
                        <Button
                            variant="outlined"
                            onClick={() => {
                                if (fullUser) {
                                    setFormData({
                                        name: fullUser.name || "",
                                        phone: fullUser.phone || "",
                                        birthdate: fullUser.birthdate ? new Date(fullUser.birthdate).toISOString().split("T")[0] : "",
                                        gender: fullUser.gender || "",
                                    });
                                }
                                setPasswordData({ currentPassword: "", newPassword: "" });
                                setShowPasswordFields(false);
                            }}
                            sx={{ borderColor: "#6b7280", color: "#6b7280" }}
                        >
                            Hủy
                        </Button>

                    </Grid>

                    <Grid>
                        <Button
                            type="submit"
                            variant="contained"
                            disabled={isSaving}
                            sx={{ backgroundColor: "#C26C85", "&:hover": { backgroundColor: "#A35C72" } }}
                        >
                            {isSaving ? <CircularProgress size={24} color="inherit" /> : "Cập nhật"}
                        </Button>
                    </Grid>
                </Grid>

                <Snackbar
                    open={snackbar.open}
                    autoHideDuration={6000}
                    onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
                    anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                    sx={{
                        mt: '70px',
                        mr: '12px'
                    }}
                >
                    <Alert
                        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
                        severity={snackbar.severity}
                        sx={{ width: '100%' }}
                    >
                        {snackbar.message}
                    </Alert>
                </Snackbar>
            </form>
        </div>
    );
}
