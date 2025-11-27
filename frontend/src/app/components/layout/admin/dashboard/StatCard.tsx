import React from 'react';
import { Paper, Box, Typography, Avatar } from '@mui/material';

interface StatCardProps {
    title: string;
    value: string | number;
    icon: React.ReactNode;
    color: string;
}

export default function StatCard({ title, value, icon, color }: StatCardProps) {
    return (
        <Paper elevation={0} sx={{ p: 2, borderRadius: 3, boxShadow: '0px 4px 20px rgba(0,0,0,0.05)', height: '100%' }}>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: `${color}20`, color: color, width: 40, height: 40, borderRadius: '9999px' }}>
                    {icon}
                </Avatar>
                <Box>
                    <Typography variant="caption" color="text.secondary">
                        {title}
                    </Typography>
                    <Typography variant="h6" fontWeight="bold" color="text.primary">
                        {value}
                    </Typography>

                </Box>

            </Box>
        </Paper>
    );
}