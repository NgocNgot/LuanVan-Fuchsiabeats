// @/app/events/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

import { Event } from "@/types/Event";
import { fetchEvents, EventFilters } from "@/api/events";
import EventFilterSidebar from "./EventFilterSidebar"; // Import filter mới
import EventCard from "@/app/components/layout/user/EventCard"; // Import card mới
import Breadcrumb from "../components/layout/user/Breadcrumb";

import { Grid, Pagination } from "@mui/material";

export default function EventsPage() {
    const searchParams = useSearchParams();
    const router = useRouter();

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, [searchParams]);

    const [sortOption, setSortOption] = useState("upcoming");

    const activeFilters: EventFilters = {
        eventType: searchParams.get("eventType"),
        city: searchParams.get("city"),
        timeFrom: searchParams.get("timeFrom"),
        timeTo: searchParams.get("timeTo"),
    };

    // State 1: Lưu trữ data gốc, chưa qua xử lý từ API
    const [allFetchedEvents, setAllFetchedEvents] = useState<Event[]>([]);
    // State 2: Lưu trữ data đã được lọc/sắp xếp để hiển thị
    const [events, setEvents] = useState<Event[]>([]);

    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const eventsPerPage = 12;

    // Hàm fetch data (CHỈ FETCH VÀ SET DATA GỐC)
    const fetchAndSetEvents = async (filters: EventFilters) => {
        setLoading(true);
        setCurrentPage(1);
        try {
            const data = await fetchEvents(filters);
            // Chỉ set data gốc, không sắp xếp ở đây
            setAllFetchedEvents(data);
        } catch (err) {
            console.error("Error loading events:", err);
            setAllFetchedEvents([]);
        } finally {
            setLoading(false);
        }
    };

    // [EFFECT 1] Gọi API khi filter (searchParams) thay đổi
    useEffect(() => {
        fetchAndSetEvents(activeFilters);
    }, [searchParams]);

    // [EFFECT 2] Xử lý lọc và sắp xếp bất cứ khi nào data gốc hoặc sortOption thay đổi
    useEffect(() => {
        let processedEvents = [...allFetchedEvents];
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Chuẩn hóa về 0h00'00" để so sánh ngày

        // 1. LỌC (FILTER) THEO YÊU CẦU
        if (sortOption === "upcoming") {
            // Lọc bỏ các event đã diễn ra (trước ngày hôm nay)
            processedEvents = processedEvents.filter(event => {
                const eventDate = new Date(event.time);
                return eventDate.getTime() >= today.getTime();
            });
        }
        // (Các sort khác như 'latest' sẽ hiển thị cả event đã qua)

        // 2. SẮP XẾP (SORT)
        switch (sortOption) {
            case "upcoming": // Sắp diễn ra (gần nhất -> xa nhất)
                processedEvents.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());
                break;
            case "latest": // Mới nhất (xa nhất -> gần nhất, theo ngày diễn ra)
                processedEvents.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
                break;
            case "a-z":
                processedEvents.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case "z-a":
                processedEvents.sort((a, b) => b.name.localeCompare(a.name));
                break;
            default:
                break;
        }

        // Set state cuối cùng để render
        setEvents(processedEvents);
        setCurrentPage(1); // Reset trang về 1 khi sort

    }, [allFetchedEvents, sortOption]); // Chạy lại khi data gốc hoặc sort thay đổi

    // Hàm được gọi bởi FilterSidebar
    const handleFilterChange = (filters: EventFilters) => {
        const params = new URLSearchParams();

        const setParam = (key: string, value: string | null | undefined) => {
            if (value) params.set(key, value);
        };

        setParam("eventType", filters.eventType);
        setParam("city", filters.city);
        setParam("timeFrom", filters.timeFrom);
        setParam("timeTo", filters.timeTo);

        router.replace(`/events?${params.toString()}`);
    };

    // Xử lý Sắp xếp (CHỈ CẦN SET STATE)
    const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const value = e.target.value;
        // Chỉ cần set state, [Effect 2] sẽ tự động chạy
        setSortOption(value);
    };

    // Logic Pagination (dùng state 'events' đã xử lý)
    const totalPages = Math.ceil(events.length / eventsPerPage);
    const currentEvents = events.slice(
        (currentPage - 1) * eventsPerPage,
        currentPage * eventsPerPage
    );

    // Animation variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.07 },
        },
    };

    return (
        <div className="container mx-auto px-10 text-gray-800">
            <Breadcrumb items={[{ name: "Sự kiện", href: "/events" }]} />

            <Grid container spacing={3} className="pt-3">
                {/* Sidebar Lọc */}
                <Grid size={{ xs: 12, sm: 3 }}>
                    <EventFilterSidebar
                        activeFilters={activeFilters}
                        onFilterChange={handleFilterChange}
                    />
                </Grid>

                {/* Danh sách Sự kiện */}
                <Grid size={{ xs: 12, sm: 9 }}>
                    {/* Thanh Sắp xếp */}
                    <div className="flex items-center justify-end mb-4">
                        <div className="flex items-center space-x-2">
                            <label htmlFor="sort" className="text-gray-800 text-sm font-medium">Sắp xếp theo</label>
                            <select
                                id="sort"
                                value={sortOption}
                                onChange={handleSortChange}
                                className="border border-gray-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-rose-300"
                            >
                                <option value="upcoming">Sắp diễn ra</option>
                                <option value="latest">Mới nhất</option>
                                <option value="a-z">Từ A-Z</option>
                                <option value="z-a">Từ Z-A</option>
                            </select>
                        </div>
                    </div>

                    {/* Hiển thị danh sách */}
                    {loading ? (
                        <div className="text-center py-20 text-gray-500">Đang tải sự kiện...</div>
                    ) : events.length === 0 ? (
                        <div className="text-center py-20 text-gray-500">Không tìm thấy sự kiện nào phù hợp.</div>
                    ) : (
                        <>
                            <motion.div
                                layout
                                variants={containerVariants}
                                initial="hidden"
                                animate="visible"
                                exit="hidden"
                                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4"
                            >
                                <AnimatePresence>
                                    {currentEvents.map((event) => (
                                        <EventCard key={event._id} event={event} />
                                    ))}
                                </AnimatePresence>
                            </motion.div>

                            {/* Phân trang */}
                            {totalPages > 1 && (
                                <div className="flex justify-center mt-8">
                                    <Pagination
                                        count={totalPages}
                                        page={currentPage}
                                        onChange={(_, value) => {
                                            setCurrentPage(value);
                                            window.scrollTo({ top: 0, behavior: "smooth" });
                                        }}
                                        color="primary"
                                        size="medium"
                                        sx={{
                                            "& .MuiPaginationItem-root": { color: "#C26C85" },
                                            "& .Mui-selected": { backgroundColor: "#C26C85 !important", color: "white !important" },
                                        }}
                                    />
                                </div>
                            )}
                        </>
                    )}
                </Grid>
            </Grid>
        </div>
    );
}