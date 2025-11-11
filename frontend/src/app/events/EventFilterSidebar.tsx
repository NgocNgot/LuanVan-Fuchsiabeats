"use client";

import React, { useEffect, useState } from "react";
import { Event } from "@/types/Event";
import { fetchEvents, EventFilters } from "@/api/events";

import { X } from "lucide-react";

import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Autocomplete from "@mui/material/Autocomplete";

interface EventFilterSidebarProps {
    activeFilters: EventFilters;
    onFilterChange: (filters: EventFilters) => void;
}

export default function EventFilterSidebar({
    activeFilters,
    onFilterChange,
}: EventFilterSidebarProps) {
    const [eventTypesList, setEventTypesList] = useState<string[]>([]);
    const [citiesList, setCitiesList] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);

    const [selectedCity, setSelectedCity] = useState(activeFilters.city || null);
    const [timeFrom, setTimeFrom] = useState(activeFilters.timeFrom || "");
    const [timeTo, setTimeTo] = useState(activeFilters.timeTo || "");

    const { eventType: activeEventType } = activeFilters;

    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                const allEvents = await fetchEvents();

                const types = Array.from(
                    new Set(allEvents.map((e) => e.eventType))
                ).sort();
                const cities = Array.from(
                    new Set(allEvents.map((e) => e.place.city))
                ).sort();

                setEventTypesList(types);
                setCitiesList(cities);
            } catch (err) {
                console.error("Lỗi khi tải dữ liệu filter:", err);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    useEffect(() => {
        setSelectedCity(activeFilters.city || null);
        setTimeFrom(activeFilters.timeFrom || "");
        setTimeTo(activeFilters.timeTo || "");
    }, [activeFilters]);

    const handleEventTypeClick = (type: string) => {
        onFilterChange({ ...activeFilters, eventType: type });
    };

    const clearEventType = () => {
        onFilterChange({ ...activeFilters, eventType: undefined });
    };

    const handleCityChange = (city: string | null) => {
        setSelectedCity(city);
        onFilterChange({ ...activeFilters, city: city || undefined });
    };
    const handleTimeFromChange = (value: string) => {
        setTimeFrom(value);
        onFilterChange({ ...activeFilters, timeFrom: value || undefined });
    };
    const handleTimeToChange = (value: string) => {
        setTimeTo(value);
        onFilterChange({ ...activeFilters, timeTo: value || undefined });
    };

    const handleClearAllFilters = () => {
        setSelectedCity(null);
        setTimeFrom("");
        setTimeTo("");
        onFilterChange({
            ...activeFilters,
            city: undefined,
            timeFrom: undefined,
            timeTo: undefined,
        });
    };

    if (loading) return <p>Đang tải bộ lọc...</p>;

    const muiInputSx = {
        "& .MuiOutlinedInput-root": {
            "& fieldset": { borderColor: "#E5E7EB" },
            "&:hover fieldset": { borderColor: "#C26C85" },
            "&.Mui-focused fieldset": { borderColor: "#C26C85" },
        },
        "& .MuiInputLabel-root": { color: "#6B7280" },
        "& .MuiInputLabel-root.Mui-focused": { color: "#C26C85" },
    };
    const muiDateInputSx = {
        "& .MuiOutlinedInput-notchedOutline": { borderColor: "#E5E7EB" },
        "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#C26C85" },
        "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#C26C85" },
        ...muiInputSx,
    };

    return (
        <aside className="border rounded-xl p-4 bg-white shadow-sm text-sm border-gray-200">

            <div className="my-2 flex items-center gap-2">
                <h3 className="font-semibold m-0">SỰ KIỆN</h3>
                <span className="flex-1 h-px bg-gray-300"></span>
                <Tooltip title="Xóa lọc loại sự kiện" arrow>
                    <button
                        className="flex items-center text-sm font-medium transition duration-150 text-gray-700 hover:text-rose-300"
                        onClick={clearEventType}
                    >
                        <X size={20} />
                    </button>
                </Tooltip>
            </div>

            <List component="div" disablePadding>
                {eventTypesList.map((type) => (
                    <ListItemButton
                        key={type}
                        className="py-1"
                        onClick={() => handleEventTypeClick(type)}
                    >
                        <span
                            className={`block w-full text-sm transition duration-150 ${activeEventType === type
                                ? "text-dark-pink font-semibold"
                                : "text-gray-800 hover:text-rose-300"
                                }`}
                        >
                            {type}
                        </span>
                    </ListItemButton>
                ))}
            </List>

            {/* BỘ LỌC CHUNG */}
            <div className="mb-4 mt-4 flex items-center gap-2">
                <h3 className="font-semibold m-0">BỘ LỌC</h3>
                <span className="flex-1 h-px bg-gray-300"></span>
                <Tooltip title="Xóa bộ lọc" arrow>
                    <button
                        className="text-gray-700 hover:text-rose-300"
                        onClick={handleClearAllFilters}
                    >
                        <X size={20} />
                    </button>
                </Tooltip>
            </div>
            <Autocomplete
                options={citiesList}
                getOptionLabel={(option) => option}
                value={selectedCity}
                onChange={(_, newValue) => handleCityChange(newValue)}
                renderInput={(params) => (
                    <TextField
                        {...params}
                        label="Chọn thành phố"
                        size="small"
                        fullWidth
                        sx={muiInputSx}
                    />
                )}
                clearOnEscape
            />
            <div className="mt-4 mb-4">
                <TextField
                    fullWidth
                    size="small"
                    label="Diễn ra từ ngày"
                    type="date"
                    value={timeFrom}
                    onChange={(e) => handleTimeFromChange(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                    sx={muiDateInputSx}
                />
            </div>
            <div className="mt-4 mb-2">
                <TextField
                    fullWidth
                    size="small"
                    label="Diễn ra đến ngày"
                    type="date"
                    value={timeTo}
                    onChange={(e) => handleTimeToChange(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                    sx={muiDateInputSx}
                />
            </div>
        </aside>
    );
}