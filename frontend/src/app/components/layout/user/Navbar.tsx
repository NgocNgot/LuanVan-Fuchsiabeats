"use client";
import { useEffect, useState, useRef, MouseEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
    TextField, InputAdornment, IconButton, Button, Snackbar, Alert, AlertTitle, Stack,
    Badge, Popover, Menu, MenuItem, Typography, Drawer, Box, List, ListItem, ListItemText
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ShoppingCartRoundedIcon from '@mui/icons-material/ShoppingCartRounded';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import NotificationsRoundedIcon from '@mui/icons-material/NotificationsRounded';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import { motion, AnimatePresence } from "framer-motion";
import Cookies from "js-cookie";
import axios from "axios";
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';

import { useAuth } from "@/context/AuthContext";
import { getCartByCustomer } from "@/api/carts";
import { getCustomerIdFromToken } from "@/api/customers";
import { getCustomerByUserId, markNotificationsAsReadAPI } from "@/api/customers";
import { Notification } from "@/types/Customer";

interface NavbarProps {
    onLoginClick: () => void;
}

interface CartItemDisplay {
    id: string;
    name: string;
    image: string;
    quantity: number;
    price: number;
    artist?: {
        name: string;
    };
}

export default function Navbar({ onLoginClick }: NavbarProps) {
    const { user, logout, isLoading } = useAuth();
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    const router = useRouter();
    const [searchText, setSearchText] = useState("");

    // State cho Mobile Drawer
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const [cartItemCount, setCartItemCount] = useState(0);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [cartItems, setCartItems] = useState<CartItemDisplay[]>([]);
    const cartAnchorRef = useRef<HTMLDivElement | null>(null);
    const popoverTimerRef = useRef<NodeJS.Timeout | null>(null);
    const [isNotifyPopoverOpen, setIsNotifyPopoverOpen] = useState(false);
    const notifyAnchorRef = useRef<HTMLButtonElement | null>(null);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadNotifCount, setUnreadNotifCount] = useState(0);
    const [currentCustomerId, setCurrentCustomerId] = useState<string | null>(null);

    const [profileMenuAnchor, setProfileMenuAnchor] = useState<null | HTMLElement>(null);
    const isProfileMenuOpen = Boolean(profileMenuAnchor);

    const handleProfileMenuOpen = (event: MouseEvent<HTMLElement>) => {
        setProfileMenuAnchor(event.currentTarget);
    };
    const handleProfileMenuClose = () => {
        setProfileMenuAnchor(null);
    };

    useEffect(() => {
        const fetchCartData = async () => {
            try {
                const token = Cookies.get("token");
                if (user && token) {
                    const customerId = await getCustomerIdFromToken(token);
                    if (customerId) {
                        const cartData = await getCartByCustomer(customerId, token);
                        const formattedItems: CartItemDisplay[] = cartData.data.items.map((item: any) => ({
                            id: item.product._id,
                            name: item.product.name,
                            image: item.product.images[0],
                            quantity: item.quantity,
                            price: item.product.price,
                            artist: item.product.artist ? { name: item.product.artist.name } : undefined,
                        }));
                        setCartItems(formattedItems);
                        setCartItemCount(formattedItems.length);
                    }
                    const customerData = await getCustomerByUserId(user.id, token);
                    if (customerData && customerData.notifications) {
                        setNotifications(customerData.notifications);
                        const unreadCount = customerData.notifications.filter(
                            (n: Notification) => !n.isRead
                        ).length;
                        setUnreadNotifCount(unreadCount);
                        setCurrentCustomerId(customerData._id);
                    }
                } else {
                    const localCart = JSON.parse(localStorage.getItem("cart") || "[]");
                    const formattedItems: CartItemDisplay[] = localCart.map((item: any) => ({
                        id: item.productId,
                        name: item.name,
                        image: item.image,
                        quantity: item.quantity,
                        price: item.price,
                        artist: item.artist ? { name: item.artist.name } : undefined,
                    }));
                    setCartItems(formattedItems);
                    setCartItemCount(formattedItems.length);

                    setNotifications([]);
                    setUnreadNotifCount(0);
                    setCurrentCustomerId(null);
                }
            } catch (error) {
                console.error("Failed to fetch cart:", error);
                setCartItems([]);
                setCartItemCount(0);
                setNotifications([]);
                setUnreadNotifCount(0);
            }
        };

        const handleCartUpdate = (event: Event) => {
            fetchCartData();
            const customEvent = event as CustomEvent<{ openPopover?: boolean }>;
            if (customEvent.detail?.openPopover) {
                if (popoverTimerRef.current) {
                    clearTimeout(popoverTimerRef.current);
                }
                setIsCartOpen(true);
                popoverTimerRef.current = setTimeout(() => {
                    setIsCartOpen(false);
                }, 3000);
            }
        };

        window.addEventListener('cartUpdated', handleCartUpdate);
        fetchCartData();

        return () => {
            window.removeEventListener('cartUpdated', handleCartUpdate);
        };
    }, [user, isLoading]);

    const handleLogout = () => {
        setShowLogoutConfirm(false);
        logout();
    };

    const navLinks = [
        { label: "Trang chủ", href: "/" },
        { label: "Sự kiện", href: "/events" },
        { label: "Albums", href: "/shop?categoryName=Album" },
        { label: "Phụ kiện", href: "/shop?categoryName=Accessory" },
    ];

    return (
        <div className="flex flex-wrap justify-between items-center p-2 px-4 md:px-10 bg-white text-base text-gray-800 relative z-50 gap-2">
            <div className="flex items-center gap-2">
                <IconButton
                    onClick={() => setMobileMenuOpen(true)}
                    edge="start"
                    sx={{ color: '#C26C85', mr: -1, display: { xs: 'flex', md: 'none' } }}
                >
                    <MenuIcon sx={{ fontSize: 28 }} />
                </IconButton>

                {/* Logo */}
                <Link href="/" className="relative h-12 w-32 md:h-16 md:w-40 flex-shrink-0">
                    <Image
                        src="https://pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev/Logo.png"
                        alt="Logo"
                        fill
                        className="object-contain"
                    />
                </Link>
            </div>

            <div className="hidden md:flex items-center gap-10">
                {navLinks.map((link) => (
                    <Link key={link.href} className="hover:text-rose-300 whitespace-nowrap font-medium" href={link.href}>
                        {link.label}
                    </Link>
                ))}
            </div>

            <div className="flex-1 max-w-xs min-w-[150px]">
                <TextField
                    size="small"
                    fullWidth
                    placeholder="Tìm kiếm..."
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" && searchText.trim()) {
                            router.push(`/shop?q=${encodeURIComponent(searchText.trim())}`);
                        }
                    }}
                    sx={{
                        borderRadius: "9999px",
                        '& .MuiOutlinedInput-root': {
                            borderRadius: "9999px",
                            bgcolor: '#f9fafb',
                            '& fieldset': { borderColor: '#e5e7eb' },
                            '&:hover fieldset': { borderColor: '#C26C85' },
                            '&.Mui-focused fieldset': { borderColor: '#C26C85' },
                        },
                    }}
                    InputProps={{
                        endAdornment: (
                            <InputAdornment position="end">
                                <IconButton edge="end" onClick={() => {
                                    if (searchText.trim()) {
                                        router.push(`/shop?q=${encodeURIComponent(searchText.trim())}`);
                                    }
                                }}>
                                    <SearchIcon />
                                </IconButton>
                            </InputAdornment>
                        ),
                    }}
                />
            </div>

            <div className="flex gap-1 md:gap-4 items-center">
                {isLoading ? (
                    <div className="animate-pulse bg-gray-200 h-10 w-28 rounded-full" />
                ) : user ? (
                    <div className="flex items-center gap-1 md:gap-2">
                        <IconButton
                            ref={notifyAnchorRef}
                            onClick={(e) => { e.stopPropagation(); setIsNotifyPopoverOpen((p) => !p); }}
                            size="small"
                        >
                            <Badge color="error" variant="dot" invisible={unreadNotifCount === 0}>
                                <NotificationsRoundedIcon color="action" sx={{ fontSize: { xs: 26, md: 32 } }} />
                            </Badge>
                        </IconButton>
                        <Popover
                            open={isNotifyPopoverOpen}
                            anchorEl={notifyAnchorRef.current}
                            onClose={async () => {
                                setIsNotifyPopoverOpen(false);

                                if (unreadNotifCount > 0 && currentCustomerId) {
                                    const token = Cookies.get("token");
                                    if (!token) return;

                                    try {
                                        await markNotificationsAsReadAPI(currentCustomerId, token);
                                        setUnreadNotifCount(0);
                                        setNotifications((prevNotifs) =>
                                            prevNotifs.map((n) => ({ ...n, isRead: true }))
                                        );
                                    } catch (error) {
                                        console.error("Failed to mark notifications as read:", error);
                                    }
                                }
                            }}
                            anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
                            transformOrigin={{ vertical: "top", horizontal: "center" }}
                            slotProps={{
                                paper: {
                                    sx: { mt: 1, width: 320, borderRadius: 2, boxShadow: 4, p: 2, zIndex: 1401, maxHeight: 400, overflow: 'hidden' },
                                },
                            }}
                            disableRestoreFocus
                        >
                            <Typography variant="subtitle1" fontWeight="bold" color="text.primary" gutterBottom>Thông báo</Typography>
                            {notifications.length > 0 ? (
                                <div className="flex flex-col gap-1 max-h-80 overflow-y-auto">
                                    {[...notifications].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((notif) => (
                                        <div key={notif._id} className={`flex items-start gap-2.5 p-2 rounded-md cursor-pointer transition ${!notif.isRead ? 'bg-rose-50' : 'hover:bg-gray-50'}`} onClick={() => { if (notif.orderId) { router.push(`/user/me?tab=orders&id=${notif.orderId}`); setIsNotifyPopoverOpen(false); } }}>
                                            <div className={`h-2.5 w-2.5 rounded-full mt-1 flex-shrink-0 ${!notif.isRead ? 'bg-dark-pink' : 'bg-gray-300'}`}></div>
                                            <div className="flex-1 text-sm">
                                                <span className="text-gray-800 leading-snug">{notif.message}</span>
                                                <Typography variant="caption" display="block" color="textSecondary" sx={{ mt: 0.5 }}>{formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true, locale: vi })}</Typography>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (<Typography variant="body2" color="textSecondary" align="center" sx={{ p: 2 }}>Bạn không có thông báo nào.</Typography>)}
                        </Popover>

                        <IconButton id="profile-button" onClick={handleProfileMenuOpen} size="small">
                            <PersonRoundedIcon color="action" sx={{ fontSize: { xs: 26, md: 32 } }} />
                        </IconButton>
                        <Menu
                            id="profile-menu"
                            anchorEl={profileMenuAnchor}
                            open={isProfileMenuOpen}
                            onClose={handleProfileMenuClose}
                            MenuListProps={{ 'aria-labelledby': 'profile-button' }}
                            anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                            transformOrigin={{ vertical: 'top', horizontal: 'center' }}
                            slotProps={{ paper: { sx: { mt: 1, borderRadius: 2, boxShadow: 4, minWidth: 120 } } }}
                        >
                            <MenuItem onClick={() => { router.push('/user/me'); handleProfileMenuClose(); }}>Tài khoản</MenuItem>
                            <MenuItem onClick={() => { router.push('/user/me?tab=orders'); handleProfileMenuClose(); }}>Đơn hàng</MenuItem>
                            <MenuItem onClick={() => { router.push('/user/me?tab=tickets'); handleProfileMenuClose(); }}>Vé sự kiện</MenuItem>
                            <MenuItem onClick={() => { handleProfileMenuClose(); setShowLogoutConfirm(true); }}>Đăng xuất</MenuItem>
                        </Menu>
                    </div>
                ) : (
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={onLoginClick}
                        className="bg-dark-pink text-white px-3 py-1.5 md:px-6 md:py-2 text-xs md:text-base rounded-full hover:bg-rose-300 whitespace-nowrap"
                    >
                        Đăng nhập
                    </motion.button>
                )}

                {user && (user.role === "ADMIN" || user.role === "MANAGER" || user.role === "STAFF") ? (
                    <Link href="/admin">
                        <SettingsOutlinedIcon sx={{ fontSize: { xs: 26, md: 32 } }} className="hover:text-rose-300 cursor-pointer text-gray-600" />
                    </Link>
                ) : (
                    <div
                        ref={cartAnchorRef}
                        className="cursor-pointer flex items-center"
                        onMouseEnter={() => setIsCartOpen(true)}
                        onMouseLeave={() => setIsCartOpen(false)}
                    >
                        <Link href="/cart">
                            <Badge badgeContent={cartItemCount} sx={{ "& .MuiBadge-badge": { backgroundColor: "#C26C85", color: "white" } }}>
                                <ShoppingCartRoundedIcon color="action" sx={{ fontSize: { xs: 26, md: 32 } }} />
                            </Badge>
                        </Link>
                        <Popover
                            open={isCartOpen}
                            anchorEl={cartAnchorRef.current}
                            onClose={() => setIsCartOpen(false)}
                            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                            transformOrigin={{ vertical: "top", horizontal: "right" }}
                            slotProps={{ paper: { sx: { mt: 1, width: 320, borderRadius: 2, boxShadow: 4, p: 2, overflow: "hidden" } } }}
                            disableRestoreFocus
                            sx={{ pointerEvents: 'none' }}
                        >
                            <div style={{ pointerEvents: 'auto' }}>
                                <h3 className="font-bold text-lg mb-3 text-gray-800">Giỏ hàng</h3>
                                {cartItems.length > 0 ? (
                                    <div className="max-h-60 overflow-y-auto">
                                        {cartItems.slice(-2).reverse().map((item) => (
                                            <div key={item.id} className="flex items-center gap-3 py-2 border-b border-gray-200 last:border-b-0">
                                                <Image src={item.image} alt={item.name} width={50} height={50} className="rounded object-cover" />
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-semibold text-sm text-gray-700 truncate">{item.name}</p>
                                                    <p className="text-xs text-gray-500">{item.quantity} x {item.price.toLocaleString("vi-VN")}đ</p>
                                                </div>
                                            </div>
                                        ))}
                                        <div className="mt-3">
                                            <Link href="/cart" passHref>
                                                <Button fullWidth variant="contained" sx={{ bgcolor: "#C26C85", borderRadius: '8px', "&:hover": { bgcolor: "#FDA4AF" } }}>Xem giỏ hàng</Button>
                                            </Link>
                                        </div>
                                    </div>
                                ) : <p className="text-gray-500 text-center py-2">Trống</p>}
                            </div>
                        </Popover>
                    </div>
                )}
            </div>

            <Drawer
                anchor="left"
                open={mobileMenuOpen}
                onClose={() => setMobileMenuOpen(false)}
                PaperProps={{ sx: { width: 250, p: 2 } }}
            >
                <Box display="flex" justifyContent="space-between" alignItems="center" >
                    <Typography variant="h6" fontWeight="bold" className="text-dark-pink">Menu</Typography>
                    <IconButton onClick={() => setMobileMenuOpen(false)}>
                        <CloseIcon />
                    </IconButton>
                </Box>
                <List>
                    {navLinks.map((link) => (
                        <ListItem key={link.href} disablePadding>
                            <Link href={link.href} className="w-full" onClick={() => setMobileMenuOpen(false)}>
                                <ListItemText
                                    primary={link.label}
                                    primaryTypographyProps={{
                                        fontWeight: 'medium',
                                        fontSize: '1rem',
                                        className: "hover:text-dark-pink transition-colors py-1 pl-2"
                                    }}
                                />
                            </Link>
                        </ListItem>
                    ))}
                </List>
            </Drawer>

            {/* Logout Snackbar (Giữ nguyên) */}
            <Snackbar open={showLogoutConfirm} anchorOrigin={{ vertical: "top", horizontal: "center" }} onClose={() => setShowLogoutConfirm(false)}>
                <Alert severity="warning" sx={{ backgroundColor: "#fff", boxShadow: "revert", color: "#1F2937" }}>
                    <AlertTitle>Bạn có chắc chắn muốn đăng xuất không?</AlertTitle>
                    <Stack direction="row" spacing={1} justifyContent="flex-end" marginTop={2}>
                        <Button size="small" variant="outlined" onClick={() => setShowLogoutConfirm(false)} sx={{ borderRadius: "8px", borderColor: "#1F2937", color: "#1F2937", "&:hover": { borderColor: "#C26C85" } }}>Hủy</Button>
                        <Button size="small" variant="contained" onClick={handleLogout} sx={{ borderRadius: "8px", backgroundColor: "#C26C85", "&:hover": { backgroundColor: "#fb7185" } }}>Ok</Button>
                    </Stack>
                </Alert>
            </Snackbar>
        </div>
    );
}
