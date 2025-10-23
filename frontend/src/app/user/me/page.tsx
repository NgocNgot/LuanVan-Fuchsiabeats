"use client";

import { Suspense } from 'react';
import { useSearchParams } from "next/navigation";
import UserSidebar from "./UserSidebar";
import Profile from "./Profile";
import Addresses from "./Addresses";
import OrdersHistory from "./OrdersHistory";
import Breadcrumb from "@/app/components/layout/user/Breadcrumb";

import { CircularProgress, Typography } from '@mui/material';


// Một component tạm thời cho các mục chưa làm
const Placeholder = ({ title }: { title: string }) => (
    <div>
        <Typography variant="h5" component="h1" fontWeight="bold">{title}</Typography>
        <Typography className="rounded-xl shadow-md p-6">Nội dung cho mục này sẽ được cập nhật sớm.</Typography>
    </div>
);


function PageContent() {
    const searchParams = useSearchParams();
    const tab = searchParams.get("tab") || "profile";

    const renderContent = () => {
        switch (tab) {
            case "profile":
                return <Profile />;
            case "addresses":
                return <Addresses />
            case "orders":
                return <OrdersHistory />;
            case "tickets":
                return <Placeholder title="Vé của tôi" />;
            default:
                return <Profile />;
        }
    };

    return (
        <div className="container mx-auto px-10 text-gray-800">
            <Breadcrumb items={[{ name: "Tài khoản", href: "/user/me" }]} />

            <div className="flex flex-col md:flex-row gap-6 pt-4">
                <UserSidebar />
                <main className="flex-1">
                    {renderContent()}
                </main>
            </div>

        </div>
    );
}

export default function UserPage() {
    return (
        <Suspense fallback={<div className="flex justify-center items-center h-screen"><CircularProgress /></div>}>
            <PageContent />
        </Suspense>
    )
}