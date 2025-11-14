"use client";
import { Typography, Paper, Box } from "@mui/material";

export default function AdminDashboardPage() {
    return (
        <Box>
            <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
                Dashboard
            </Typography>
            <Paper sx={{ p: 3 }}>
                <Typography variant="h6">Xin chào Admin!</Typography>
                <Typography>
                    Chào mừng bạn đến với trang quản trị.
                </Typography>
            </Paper>
        </Box>
    );
}