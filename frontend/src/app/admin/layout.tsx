"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser } from "@/api/auth";
import { Box, CircularProgress, ThemeProvider, CssBaseline, Typography } from "@mui/material";
import Sidebar from "../components/layout/admin/Sidebar";
import { adminTheme } from "./theme";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [isAuthorized, setIsAuthorized] = useState(false);

    useEffect(() => {
        const checkAccess = async () => {
            const token = localStorage.getItem("token");
            if (!token) {
                router.push("/");
                return;
            }

            try {
                const res = await getCurrentUser(token);
                const role = res.user.role;

                if (role !== "ADMIN" && role !== "MANAGER" && role !== "STAFF") {
                    router.push("/"); // Về trang chủ nếu không phải admin/staff
                } else {
                    setIsAuthorized(true); // Cho phép truy cập
                }
            } catch (err) {
                console.error("Lỗi xác thực:", err);
                localStorage.removeItem("token");
                router.push("/"); // Đẩy về login nếu token hỏng
            } finally {
                setLoading(false);
            }
        };

        checkAccess();
    }, [router]);

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                <CircularProgress color="primary" />
                <Typography sx={{ ml: 2 }}>Đang kiểm tra quyền truy cập...</Typography>
            </Box>
        );
    }

    if (!isAuthorized) {
        return null;
    }

    return (
        <ThemeProvider theme={adminTheme}>
            <CssBaseline />
            <Box sx={{ display: 'flex' }}>
                <Sidebar />
                <Box
                    component="main"
                    sx={{
                        flexGrow: 1,
                        bgcolor: '#f9fafb',
                        p: 3,
                        minHeight: '100vh',
                        minWidth: 0,
                        transition: 'margin-left 0.3s ease',
                    }}
                >
                    {children}
                </Box>
            </Box>
        </ThemeProvider>
    );
}