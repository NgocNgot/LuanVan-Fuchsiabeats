// app/user/me/Sidebar.tsx
"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import PersonIcon from '@mui/icons-material/Person';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import ConfirmationNumberIcon from '@mui/icons-material/ConfirmationNumber';

const menuItems = [
    { id: "profile", label: "Hồ sơ của tôi", icon: <PersonIcon />, href: "/user/me?tab=profile" },
    { id: "addresses", label: "Địa chỉ giao hàng", icon: <LocationOnIcon />, href: "/user/me?tab=addresses" },
    { id: "orders", label: "Đơn hàng của tôi", icon: <ReceiptLongIcon />, href: "/user/me?tab=orders" },
    { id: "tickets", label: "Vé của tôi", icon: <ConfirmationNumberIcon />, href: "/user/me?tab=tickets" },
];

export default function UserSidebar() {
    const searchParams = useSearchParams();
    const activeTab = searchParams.get("tab") || "profile";

    return (
        <div className="w-64 bg-white p-4 rounded-xl shadow-lg sticky top-24 self-start h-max">
            <nav>
                <ul>
                    {menuItems.map((item) => (
                        <li key={item.id}>
                            <Link
                                href={item.href}
                                className={`flex items-center gap-3 px-4 py-3 my-1 rounded-md transition-colors ${activeTab === item.id
                                    ? "bg-rose-100 text-dark-pink font-semibold"
                                    : "text-gray-600 hover:bg-gray-100"
                                    }`}
                            >
                                {item.icon}
                                <span>{item.label}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>
        </div>
    );
}