// src/app/components/layout/admin/dashboard/TopEventsWidget.tsx
import React from 'react';
import { Paper, Typography, Box, List, ListItem, ListItemAvatar, ListItemText, Divider, Chip } from '@mui/material';
import { Event as EventIcon } from '@mui/icons-material';
import Image from 'next/image';

interface TopEvent {
    id: string;
    name: string;
    image: string;
    ticketsSold: number;
    revenue: number;
    time: string;
}

export default function TopEventsWidget({ events }: { events: TopEvent[] }) {

    const renderRankBadge = (index: number) => {
        if (index > 2) return null;
        const colors = ['#FFD700', '#C0C0C0', '#CD7F32']; // Gold, Silver, Bronze
        return (
            <Box
                sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: 24,
                    height: 24,
                    bgcolor: colors[index],
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderBottomRightRadius: 10,
                    zIndex: 10,
                    fontSize: '0.75rem',
                    fontWeight: 'bold',
                    boxShadow: '2px 2px 4px rgba(0,0,0,0.2)'
                }}
            >
                {index + 1}
            </Box>
        );
    };

    return (
        <Paper elevation={0} sx={{ p: 3, borderRadius: 3, boxShadow: '0px 4px 20px rgba(0,0,0,0.05)', height: '100%' }}>
            <Typography variant="h6" fontWeight="bold" mb={2}>
                TOP SỰ KIỆN NỔI BẬT
            </Typography>
            <List disablePadding>
                {events.slice(0, 5).map((event, index, arr) => (
                    <React.Fragment key={event.id}>
                        <ListItem alignItems="center" sx={{ px: 0 }}>
                            <ListItemAvatar sx={{ mr: 2 }}>
                                <Box sx={{ position: 'relative', width: 80, height: 50, borderRadius: 2, overflow: 'hidden', border: '1px solid #eee' }}>
                                    {/* Render Badge */}
                                    {renderRankBadge(index)}

                                    {event.image ? (
                                        <Image src={event.image} alt={event.name} fill style={{ objectFit: 'cover' }} />
                                    ) : (
                                        <Box display="flex" alignItems="center" justifyContent="center" height="100%" bgcolor="#f5f5f5"><EventIcon color="disabled" /></Box>
                                    )}
                                </Box>
                            </ListItemAvatar>
                            <ListItemText
                                primary={
                                    <Typography variant="subtitle2" fontWeight="bold" sx={{ display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                        {event.name}
                                    </Typography>
                                }
                                secondaryTypographyProps={{ component: 'div' }}
                                secondary={
                                    <Box display="flex" justifyContent="space-between" mt={0.5} alignItems="center">
                                        <Chip label={`${event.ticketsSold} vé`} size="small" sx={{ height: 20, fontSize: '0.7rem', px: 1 }} color="default" variant="outlined" />
                                        <Typography variant="body2" color="primary" fontWeight="bold">
                                            {event.revenue.toLocaleString('vi-VN')} đ
                                        </Typography>
                                    </Box>
                                }
                            />
                        </ListItem>
                        {index < arr.length - 1 && <Divider component="li" />}
                    </React.Fragment>
                ))}
                {events.length === 0 && <Typography variant="body2" color="text.secondary">Chưa có dữ liệu</Typography>}
            </List>
        </Paper>
    );
}