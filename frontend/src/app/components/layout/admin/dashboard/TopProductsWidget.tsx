import React from 'react';
import { Paper, Typography, Box, List, ListItem, ListItemAvatar, ListItemText, Divider } from '@mui/material';
import Image from 'next/image';
import { EmojiEvents } from '@mui/icons-material'; // Import icon cúp nếu cần, hoặc dùng số

interface TopProduct {
    id: string;
    name: string;
    image: string;
    sold: number;
    revenue: number;
}

export default function TopProductsWidget({ products }: { products: TopProduct[] }) {

    // Hàm tạo Badge cho Top 3
    const renderRankBadge = (index: number) => {
        if (index > 2) return null; // Chỉ hiện cho top 3

        const colors = ['#FFD700', '#C0C0C0', '#CD7F32']; // Vàng, Bạc, Đồng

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
                TOP SẢN PHẨM BÁN CHẠY
            </Typography>
            <List disablePadding>
                {products.slice(0, 5).map((product, index, arr) => (
                    <React.Fragment key={product.id}>
                        <ListItem alignItems="center" sx={{ px: 0 }}>
                            <ListItemAvatar sx={{ mr: 2 }}>
                                <Box sx={{ position: 'relative', width: 50, height: 50, borderRadius: 2, overflow: 'hidden', border: '1px solid #eee' }}>
                                    {renderRankBadge(index)}
                                    <Image
                                        src={product.image || '/placeholder.png'}
                                        alt={product.name}
                                        fill
                                        style={{ objectFit: 'cover' }}
                                    />
                                </Box>
                            </ListItemAvatar>
                            <ListItemText
                                primary={
                                    <Typography variant="subtitle2" fontWeight="bold" sx={{ display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                        {product.name}
                                    </Typography>
                                }
                                secondaryTypographyProps={{ component: 'div' }}
                                secondary={
                                    <Box display="flex" justifyContent="space-between" mt={0.5}>
                                        <Typography variant="caption" color="text.secondary" component="span">
                                            Đã bán: <strong style={{ color: '#333' }}>{product.sold}</strong>
                                        </Typography>
                                        <Typography variant="body2" color="primary.main" fontWeight="bold" component="span">
                                            {product.revenue.toLocaleString('vi-VN')} đ
                                        </Typography>
                                    </Box>
                                }
                            />
                        </ListItem>
                        {index < arr.length - 1 && <Divider component="li" />}
                    </React.Fragment>
                ))}
                {products.length === 0 && <Typography variant="body2" color="text.secondary">Chưa có dữ liệu</Typography>}
            </List>
        </Paper>
    );
}