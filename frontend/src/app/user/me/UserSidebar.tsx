// app/user/me/Sidebar.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
// import PersonIcon from '@mui/icons-material/Person';
// import LocationOnIcon from '@mui/icons-material/LocationOn';
// import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
// import ConfirmationNumberIcon from '@mui/icons-material/ConfirmationNumber';
import {
    Drawer, Button, Typography, IconButton, Box
} from "@mui/material";
import {
    Person as PersonIcon,
    LocationOn as LocationOnIcon,
    ReceiptLong as ReceiptLongIcon,
    ConfirmationNumber as ConfirmationNumberIcon,
    Menu as MenuIcon,
    Close as CloseIcon
} from '@mui/icons-material';

const menuItems = [
    { id: "profile", label: "Hồ sơ của tôi", icon: <PersonIcon />, href: "/user/me?tab=profile" },
    { id: "addresses", label: "Địa chỉ giao hàng", icon: <LocationOnIcon />, href: "/user/me?tab=addresses" },
    { id: "orders", label: "Đơn hàng của tôi", icon: <ReceiptLongIcon />, href: "/user/me?tab=orders" },
    { id: "tickets", label: "Vé của tôi", icon: <ConfirmationNumberIcon />, href: "/user/me?tab=tickets" },
];

export default function UserSidebar() {
    const searchParams = useSearchParams();
    const activeTab = searchParams.get("tab") || "profile";
    const [openMobileMenu, setOpenMobileMenu] = useState(false);
    const NavList = ({ onClickItem }: { onClickItem?: () => void }) => (
        <nav>
            <ul className="space-y-1">
                {menuItems.map((item) => (
                    <li key={item.id}>
                        <Link
                            href={item.href}
                            onClick={onClickItem}
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 font-medium
                                ${activeTab === item.id
                                    ? "bg-rose-50 text-dark-pink"
                                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                                }`}
                        >
                            <span className={activeTab === item.id ? "text-dark-pink" : "text-gray-500"}>
                                {item.icon}
                            </span>
                            <span>{item.label}</span>
                        </Link>
                    </li>
                ))}
            </ul>
        </nav>
    );

    return (
        <>
            {/* --- MOBILE VIEW: Button mở Drawer --- */}
            <div className="md:hidden w-full">
                <Button
                    variant="outlined"
                    startIcon={<MenuIcon />}
                    onClick={() => setOpenMobileMenu(true)}
                    fullWidth
                    sx={{
                        justifyContent: 'flex-start',
                        color: '#4b5563',
                        borderColor: '#e5e7eb',
                        textTransform: 'none',
                        bgcolor: 'white',
                        py: 1.5,
                        '&:hover': { borderColor: '#d1d5db', bgcolor: '#f9fafb' }
                    }}
                >
                    MENU TÀI KHOẢN
                </Button>

                <Drawer
                    anchor="left"
                    open={openMobileMenu}
                    onClose={() => setOpenMobileMenu(false)}
                    PaperProps={{
                        sx: { width: 280, p: 2, borderTopRightRadius: 16, borderBottomRightRadius: 16 }
                    }}
                >
                    <Box className="flex justify-between items-center mb-6 pl-2">
                        <Typography variant="h6" fontWeight="bold" className="text-gray-800">
                            Tài khoản
                        </Typography>
                        <IconButton onClick={() => setOpenMobileMenu(false)} size="small">
                            <CloseIcon />
                        </IconButton>
                    </Box>

                    <NavList onClickItem={() => setOpenMobileMenu(false)} />
                </Drawer>
            </div>

            {/* --- DESKTOP VIEW: Sidebar cố định --- */}
            <div className="hidden md:block w-64 bg-white p-4 rounded-xl shadow-sm border border-gray-100 sticky top-24 self-start h-max">
                <NavList />
            </div>
        </>
    );
}