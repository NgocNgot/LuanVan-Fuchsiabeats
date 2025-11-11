"use client";
import { useEffect, useState, useRef, MouseEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
    TextField, InputAdornment, IconButton, Button, Snackbar, Alert, AlertTitle, Stack,
    Badge, Popover, Menu, MenuItem, Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ShoppingCartRoundedIcon from '@mui/icons-material/ShoppingCartRounded';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import NotificationsRoundedIcon from '@mui/icons-material/NotificationsRounded';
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
                        setCurrentCustomerId(customerData._id); // Lưu customerId để mark as read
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

    return (
        <div className="flex flex-wrap justify-between items-center p-2 px-10 bg-white  text-base text-gray-800">
            {/* Logo */}
            <Link href="/" className="relative h-16 w-40">
                <Image
                    src="https://pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev/Logo.png"
                    alt="Logo"
                    fill
                    className="object-contain"
                />
            </Link>
            <Link className="hover:text-rose-300" href="/">
                Trang chủ
            </Link>
            <Link className="hover:text-rose-300" href="/events">
                Sự kiện
            </Link>
            <Link className="hover:text-rose-300" href="/shop?categoryName=Album">
                Albums
            </Link>
            <Link className="hover:text-rose-300" href="/shop?categoryName=Accessory">
                Phụ kiện
            </Link>

            {/* Search */}
            <div className="w-90">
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
                            '& fieldset': {
                                borderColor: '#ccc',
                            },
                            '&:hover fieldset': {
                                borderColor: '#C26C85',
                            },
                            '&.Mui-focused fieldset': {
                                borderColor: '#C26C85',
                            },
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

            {/* Actions */}
            <div className="flex gap-4 items-center">
                {isLoading ? (
                    <div className="animate-pulse bg-gray-200 h-10 w-28 rounded-full" />
                ) :
                    user ? (
                        <div className="flex items-center gap-2">
                            {/* 1. Icon Thông báo + Popover */}
                            <IconButton
                                ref={notifyAnchorRef}
                                aria-label="notifications"
                                className="hover:text-rose-300"
                                onClick={async (event) => {
                                    event.stopPropagation();
                                    setIsNotifyPopoverOpen((prev) => !prev);
                                }}
                            >
                                <Badge
                                    color="error"
                                    variant="dot"
                                    overlap="circular"
                                    anchorOrigin={{ vertical: "top", horizontal: "right" }}
                                    invisible={unreadNotifCount === 0}
                                >
                                    <NotificationsRoundedIcon color="action" sx={{ fontSize: 32 }} />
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
                                anchorOrigin={{
                                    vertical: "bottom",
                                    horizontal: "center",
                                }}
                                transformOrigin={{
                                    vertical: "top",
                                    horizontal: "center",
                                }}
                                slotProps={{
                                    paper: {
                                        sx: {
                                            mt: 1,
                                            width: 320,
                                            borderRadius: 2,
                                            boxShadow: 4,
                                            p: 2,
                                            zIndex: 1401,
                                            maxHeight: 400,
                                            overflow: 'hidden'
                                        },
                                    },
                                }}
                                disableRestoreFocus
                            >
                                <Typography variant="subtitle1" fontWeight="bold" color="text.primary" gutterBottom>
                                    Thông báo
                                </Typography>
                                {notifications.length > 0 ? (
                                    <div className="flex flex-col gap-1 max-h-80 overflow-y-auto">
                                        {[...notifications]
                                            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                                            .map((notif) => (
                                                <div
                                                    key={notif._id}
                                                    className={`flex items-start gap-2.5 p-2 rounded-md cursor-pointer transition ${!notif.isRead ? 'bg-rose-50' : 'hover:bg-gray-50'
                                                        }`}
                                                    onClick={() => {
                                                        if (notif.orderId) {
                                                            router.push(`/user/me?tab=orders&id=${notif.orderId}`);
                                                            setIsNotifyPopoverOpen(false);
                                                        }
                                                    }}
                                                >
                                                    <div className={`h-2.5 w-2.5 rounded-full mt-1 flex-shrink-0 ${!notif.isRead ? 'bg-dark-pink' : 'bg-gray-300'
                                                        }`}></div>
                                                    <div className="flex-1 text-sm">
                                                        <span className="text-gray-800 leading-snug">{notif.message}</span>
                                                        <Typography variant="caption" display="block" color="textSecondary" sx={{ mt: 0.5 }}>
                                                            {formatDistanceToNow(new Date(notif.createdAt), {
                                                                addSuffix: true,
                                                                locale: vi,
                                                            })}
                                                        </Typography>
                                                    </div>
                                                </div>
                                            ))}
                                    </div>
                                ) : (
                                    <Typography variant="body2" color="textSecondary" align="center" sx={{ p: 2 }}>
                                        Bạn không có thông báo nào.
                                    </Typography>
                                )}
                            </Popover>


                            {/* 2. Icon Profile + Menu */}
                            <IconButton
                                id="profile-button"
                                aria-label="user profile"
                                aria-controls={isProfileMenuOpen ? 'profile-menu' : undefined}
                                aria-haspopup="true"
                                aria-expanded={isProfileMenuOpen ? 'true' : undefined}

                                className="hover:text-rose-300"
                                onClick={handleProfileMenuOpen}
                            >
                                <PersonRoundedIcon color="action" sx={{ fontSize: 32 }} />
                            </IconButton>
                            <Menu
                                id="profile-menu"
                                anchorEl={profileMenuAnchor}
                                open={isProfileMenuOpen}
                                onClose={handleProfileMenuClose}
                                MenuListProps={{ 'aria-labelledby': 'profile-button' }}
                                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                                transformOrigin={{ vertical: 'top', horizontal: 'center' }}
                                slotProps={{
                                    paper: {
                                        sx: {
                                            mt: 1,
                                            borderRadius: 2,
                                            boxShadow: 4,
                                            minWidth: 120,
                                        }
                                    }
                                }}
                            >
                                <MenuItem onClick={() => { router.push('/user/me'); handleProfileMenuClose(); }}>
                                    Tài khoản
                                </MenuItem>
                                <MenuItem onClick={() => { router.push('/user/me?tab=orders'); handleProfileMenuClose(); }}>
                                    Đơn hàng
                                </MenuItem>
                                <MenuItem onClick={() => {
                                    handleProfileMenuClose();
                                    setShowLogoutConfirm(true); // Tái sử dụng logic xác nhận logout
                                }}>
                                    Đăng xuất
                                </MenuItem>
                            </Menu>
                        </div>

                    ) : (
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.9 }}
                            transition={{ type: "spring", stiffness: 300 }}
                            onClick={onLoginClick}
                            className="bg-dark-pink text-white px-6 py-2 rounded-full hover:bg-rose-300">
                            Đăng nhập
                        </motion.button>
                    )}

                {user && (user.role === "ADMIN" || user.role === "MANAGER" || user.role === "STAFF") ? (
                    <Link href="/admin">
                        <SettingsOutlinedIcon
                            sx={{ fontSize: 32 }}
                            className="hover:text-rose-300 cursor-pointer"
                        />
                    </Link>
                ) : (
                    <div
                        ref={cartAnchorRef}
                        className="cursor-pointer"
                        onMouseEnter={() => setIsCartOpen(true)}
                        onMouseLeave={() => setIsCartOpen(false)}
                    >
                        <Link href="/cart">
                            <Badge
                                badgeContent={cartItemCount}
                                sx={{
                                    "& .MuiBadge-badge": {
                                        backgroundColor: "#C26C85",
                                        color: "white",
                                    },
                                }}
                            >
                                <ShoppingCartRoundedIcon
                                    color="action"
                                    sx={{ fontSize: 32 }}
                                />
                            </Badge>
                        </Link>
                        <Popover
                            open={isCartOpen}
                            anchorEl={cartAnchorRef.current}
                            onClose={() => setIsCartOpen(false)}
                            anchorOrigin={{
                                vertical: "bottom",
                                horizontal: "right",
                            }}
                            transformOrigin={{
                                vertical: "top",
                                horizontal: "right",
                            }}
                            slotProps={{
                                paper: {
                                    sx: {
                                        mt: 1,
                                        width: 380,
                                        borderRadius: 2,
                                        boxShadow: 4,
                                        p: 2,
                                        overflow: "hidden",
                                    },
                                },
                            }}
                            disableRestoreFocus
                        >
                            <h3 className="font-bold text-lg mb-3 text-gray-800">Giỏ hàng của bạn</h3>
                            {cartItems.length > 0 ? (
                                <div className="max-h-80 overflow-y-auto">
                                    {cartItems.map((item) => (
                                        <div key={item.id} className="flex items-center gap-3 py-2 border-b border-gray-200 last:border-b-0">
                                            <Image src={item.image} alt={item.name} width={60} height={60} className="rounded object-cover" />
                                            <div className="flex-1">
                                                <p className="font-semibold text-sm text-gray-700 truncate">{item.name}</p>
                                                <p className="text-xs text-gray-500">{(item.price).toLocaleString("vi-VN")} VND x ({item.quantity})</p>
                                            </div>
                                            <p className="font-semibold text-sm text-dark-pink">
                                                {(item.price * item.quantity).toLocaleString("vi-VN")} VND
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-600 text-center py-4">Giỏ hàng của bạn đang trống.</p>
                            )}
                            {cartItems.length > 0 && (
                                <div className="mt-4">
                                    <Link href="/cart" passHref>
                                        <Button
                                            fullWidth
                                            variant="contained"
                                            sx={{
                                                py: 1,
                                                backgroundColor: "#C26C85",
                                                borderRadius: '12px',
                                                "&:hover": { backgroundColor: "#FDA4AF" },
                                                '&:disabled': { backgroundColor: '#e0e0e0' }
                                            }}
                                        >
                                            Xem chi tiết giỏ hàng
                                        </Button>
                                    </Link>
                                </div>
                            )}
                        </Popover>

                    </div>
                )}
            </div>
            {showLogoutConfirm && (
                <div
                    style={{
                        position: "fixed",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        backgroundColor: "rgba(0,0,0,0.3)",
                        zIndex: 1300,
                    }}
                    onClick={() => setShowLogoutConfirm(false)}
                />
            )}

            <Snackbar
                open={showLogoutConfirm}
                anchorOrigin={{ vertical: "top", horizontal: "center" }}
                onClose={() => setShowLogoutConfirm(false)}
            >
                <Alert
                    severity="warning"
                    sx={{
                        backgroundColor: "#fff",
                        boxShadow: "revert",
                        color: "#1F2937",
                    }}
                >
                    <AlertTitle>Bạn có chắc chắn muốn đăng xuất không?</AlertTitle>

                    <Stack direction="row" spacing={1} justifyContent="flex-end" marginTop={2}>
                        <Button
                            size="small"
                            variant="outlined"
                            onClick={() => setShowLogoutConfirm(false)}
                            sx={{
                                borderRadius: "8px",
                                borderColor: "#1F2937",
                                color: "#1F2937",
                                "&:hover": { borderColor: "#C26C85" }
                            }}
                        >
                            Hủy
                        </Button>
                        <Button
                            size="small"
                            variant="contained"
                            onClick={handleLogout}
                            sx={{
                                borderRadius: "8px",
                                backgroundColor: "#C26C85",
                                "&:hover": { backgroundColor: "#fb7185" }
                            }}
                        >
                            Ok
                        </Button>
                    </Stack>
                </Alert>
            </Snackbar>
        </div>
    );
}