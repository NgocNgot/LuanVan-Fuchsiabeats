"use client";

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
    Box, Drawer, List, ListItem, ListItemButton, ListItemIcon,
    ListItemText, Collapse, Typography, Button, IconButton, Tooltip
} from '@mui/material';
import {
    BarChart as BarChartIcon,
    Category as CategoryIcon,
    MicExternalOn as MicExternalOnIcon,
    Inventory2 as Inventory2Icon,
    ConfirmationNumber as ConfirmationNumberIcon,
    Group as GroupIcon,
    ReceiptLong as ReceiptLongIcon,
    AdminPanelSettings as AdminPanelSettingsIcon,
    Settings as SettingsIcon,
    ExpandLess, ExpandMore,
    Logout as LogoutIcon,
    Menu as MenuIcon,
    ChevronLeft as ChevronLeftIcon,
    LibraryMusic as LibraryMusicIcon,
    Celebration as CelebrationIcon,
    HotelClass as HotelClassIcon,
    Extension as ExtensionIcon,
    SpaceDashboard as SpaceDashboardIcon,
    EventSeat as EventSeatIcon,
    Receipt as ReceiptIcon,
    LocalActivity as LocalActivityIcon,
} from '@mui/icons-material';

const sidebarItems = [
    { text: 'Dashboard', href: '/admin', icon: <BarChartIcon /> },
    {
        text: 'Catalog', icon: <CategoryIcon />, children: [
            { text: 'Products', href: '/admin/products', icon: <LibraryMusicIcon /> },
            { text: 'Categories', href: '/admin/categories', icon: <CategoryIcon /> },
            { text: 'Artists', href: '/admin/artists', icon: <MicExternalOnIcon /> },
            { text: 'Events', href: '/admin/events', icon: <CelebrationIcon /> },
            { text: 'Stages', href: '/admin/stages', icon: <ExtensionIcon /> },
            { text: 'Zones', href: '/admin/zones', icon: <SpaceDashboardIcon /> },
            { text: 'Seats', href: '/admin/seats', icon: <EventSeatIcon /> },
            { text: 'Event Seats', href: '/admin/event-seats', icon: <HotelClassIcon /> },
            { text: 'Vouchers', href: '/admin/vouchers', icon: <ConfirmationNumberIcon /> },
        ]
    },
    { text: 'Customers', href: '/admin/customers', icon: <GroupIcon /> },
    { text: 'Orders', href: '/admin/orders', icon: <ReceiptLongIcon /> },
    { text: 'Tickets', href: '/admin/tickets', icon: <LocalActivityIcon /> },
    { text: 'Bookings', href: '/admin/bookings', icon: <ReceiptIcon /> },
    { text: 'Our Staff', href: '/admin/staff', icon: <AdminPanelSettingsIcon /> },
    { text: 'Headers', href: '/admin/headers', icon: <SettingsIcon /> },
];

const EXPANDED_WIDTH = 220;
const COLLAPSED_WIDTH = 72;

export default function Sidebar() {
    const pathname = usePathname();
    const [openCatalog, setOpenCatalog] = useState(true);
    const [collapsed, setCollapsed] = useState(false);

    const handleCatalogClick = () => setOpenCatalog(!openCatalog);
    const handleToggleSidebar = () => setCollapsed(!collapsed);

    const handleOut = () => {
        window.location.href = '/';
    };

    const hoverStyles = {
        '&:hover, &.Mui-focusVisible': {
            backgroundColor: '#FDA4AF',
            color: '#fff',
            '& .MuiListItemIcon-root': { color: '#fff' },
        },
    };

    return (
        <Drawer
            variant="permanent"
            sx={{
                width: collapsed ? COLLAPSED_WIDTH : EXPANDED_WIDTH,
                flexShrink: 0,
                whiteSpace: 'nowrap',
                transition: 'width 0.3s ease',
                [`& .MuiDrawer-paper`]: {
                    width: collapsed ? COLLAPSED_WIDTH : EXPANDED_WIDTH,
                    transition: 'width 0.3s ease',
                    boxSizing: 'border-box',
                    borderRight: '1px solid #e0e0e0',
                    backgroundColor: '#ffffff',
                    overflowX: 'hidden',
                },
            }}
        >
            {/* Header */}
            <Box sx={{
                p: 2,
                borderBottom: '1px solid #e0e0e0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: collapsed ? 'center' : 'space-between'
            }}>
                {!collapsed && (
                    <Image
                        src="https://pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev/Logo.png"
                        alt="Admin Logo"
                        width={140}
                        height={40}
                        style={{ objectFit: "contain", cursor: "pointer" }}
                        onClick={() => (window.location.href = "/")}
                    />
                )}
                <IconButton onClick={handleToggleSidebar}>
                    {collapsed ? <MenuIcon /> : <ChevronLeftIcon />}
                </IconButton>
            </Box>

            {/* Danh sách menu */}
            <List sx={{ flexGrow: 1, p: 1 }}>
                {sidebarItems.map((item) => {
                    if (item.children) {
                        return (
                            <Box key={item.text}>
                                <Tooltip title={collapsed ? item.text : ''} placement="right">
                                    <ListItemButton
                                        onClick={handleCatalogClick}
                                        sx={{ borderRadius: '8px', ...hoverStyles }}
                                    >
                                        <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>{item.icon}</ListItemIcon>
                                        {!collapsed && <ListItemText primary={item.text} />}
                                        {!collapsed && (openCatalog ? <ExpandLess /> : <ExpandMore />)}
                                    </ListItemButton>
                                </Tooltip>

                                <Collapse in={openCatalog && !collapsed} timeout="auto" unmountOnExit>
                                    <List component="div" disablePadding sx={{ pl: 2 }}>
                                        {item.children.map((child) => {
                                            const isActive = pathname === child.href;
                                            return (
                                                <ListItem key={child.text} disablePadding sx={{ display: 'block', my: 0.5 }}>
                                                    <ListItemButton
                                                        component={Link}
                                                        href={child.href}
                                                        selected={isActive}
                                                        sx={{
                                                            borderRadius: '8px',
                                                            ...hoverStyles,
                                                            '&.Mui-selected': {
                                                                backgroundColor: 'rgba(194, 108, 133, 0.1)',
                                                                color: 'primary.main',
                                                                '&:hover': { backgroundColor: '#FDA4AF' },
                                                            },
                                                        }}
                                                    >
                                                        <ListItemIcon sx={{ minWidth: 32, color: isActive ? 'primary.main' : 'inherit' }}>
                                                            {child.icon}
                                                        </ListItemIcon>
                                                        <ListItemText primary={child.text} sx={{ fontSize: '0.9rem' }} />
                                                    </ListItemButton>
                                                </ListItem>
                                            );
                                        })}
                                    </List>
                                </Collapse>
                            </Box>
                        );
                    }

                    const isActive = pathname === item.href;
                    return (
                        <Tooltip key={item.text} title={collapsed ? item.text : ''} placement="right">
                            <ListItem disablePadding sx={{ display: 'block', my: 0.5 }}>
                                <ListItemButton
                                    component={Link}
                                    href={item.href}
                                    selected={isActive}
                                    sx={{
                                        borderRadius: '8px',
                                        ...hoverStyles,
                                        '&.Mui-selected': {
                                            backgroundColor: 'rgba(194, 108, 133, 0.1)',
                                            color: 'primary.main',
                                            '&:hover': { backgroundColor: '#FDA4AF' },
                                        },
                                    }}
                                >
                                    <ListItemIcon sx={{ minWidth: 40, color: isActive ? 'primary.main' : 'inherit' }}>
                                        {item.icon}
                                    </ListItemIcon>
                                    {!collapsed && <ListItemText primary={item.text} />}
                                </ListItemButton>
                            </ListItem>
                        </Tooltip>
                    );
                })}
            </List>

            {/* Logout */}
            <Box sx={{ p: 2, borderTop: '1px solid #e0e0e0', display: 'flex', justifyContent: 'center' }}>

                <Button
                    variant={collapsed ? "text" : "contained"}
                    fullWidth={!collapsed}
                    startIcon={!collapsed && <LogoutIcon />}
                    onClick={handleOut}
                >
                    {!collapsed ? "Exit" : <LogoutIcon />}
                </Button>

            </Box>
        </Drawer>
    );
}
