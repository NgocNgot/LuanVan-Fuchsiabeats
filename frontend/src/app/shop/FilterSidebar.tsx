"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

import { Artist } from "@/types/Artist";
import { fetchCategories } from "@/api/categories";
import { fetchProducts, ProductFilters } from "@/api/products";
import { fetchArtists } from "@/api/artists";

import { X, Disc3, Sparkle } from "lucide-react";

import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import Collapse from "@mui/material/Collapse";
import ExpandLess from "@mui/icons-material/ExpandLess";
import ExpandMore from "@mui/icons-material/ExpandMore";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Slider from "@mui/material/Slider";
import Typography from "@mui/material/Typography";
import Tooltip from "@mui/material/Tooltip";
import Autocomplete from "@mui/material/Autocomplete";

interface CategoryWithFormats {
    id: string;
    name: string;
    formats: string[];
}

interface FilterSidebarProps {
    activeFilters?: ProductFilters & { artistSlug?: string | null };
    onFilterChange?: (filters: ProductFilters & { artistSlug?: string | null }) => void;
}

export default function FilterSidebar({ activeFilters, onFilterChange }: FilterSidebarProps) {
    const [categories, setCategories] = useState<CategoryWithFormats[]>([]);
    const [artists, setArtists] = useState<Artist[]>([]);
    const [priceRange, setPriceRange] = useState<number[]>([0, 2000000]);
    const [selectedArtist, setSelectedArtist] = useState(activeFilters?.artistSlug || "");
    const [releaseDateTo, setReleaseDateTo] = useState(activeFilters?.releaseDateTo || "");

    const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({});
    const [loading, setLoading] = useState(true);
    const { categoryName: activeCategory, format: activeFormat } = activeFilters || {};

    useEffect(() => {
        (async () => {
            try {
                const [cats, arts, products] = await Promise.all([
                    fetchCategories(),
                    fetchArtists(),
                    fetchProducts(),
                ]);
                setArtists(arts);

                const data = cats.map((cat) => {
                    const formats = Array.from(
                        new Set(
                            products
                                .filter((p) => p.category?.id === cat.id && p.detail?.format)
                                .map((p) => p.detail?.format)
                        )
                    ).sort();
                    return { id: cat.id, name: cat.name, formats };
                });
                setCategories(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const toggleCategory = (catId: string) => {
        setOpenCategories((prev) => ({ ...prev, [catId]: !prev[catId] }));
    };

    const createUrl = (params: Record<string, string> = {}) => {
        const merged = { ...activeFilters, ...params };
        const query = new URLSearchParams();

        if (merged.categoryName) query.set("categoryName", merged.categoryName);
        if (merged.format) query.set("format", merged.format);
        if (merged.artistSlug) query.set("artistSlug", merged.artistSlug);
        if (merged.minPrice) query.set("minPrice", merged.minPrice.toString());
        if (merged.maxPrice) query.set("maxPrice", merged.maxPrice.toString());
        if (merged.releaseDateTo) query.set("releaseDateTo", merged.releaseDateTo);

        return query.toString() ? `/shop?${query.toString()}` : "/shop";
    };


    const handleArtistChange = (slug: string) => {
        setSelectedArtist(slug);
        onFilterChange?.({ ...activeFilters, artistSlug: slug });
    };

    const handlePriceChange = (_: Event | React.SyntheticEvent<Element, Event>, newValue: number | number[]) => {
        setPriceRange(newValue as number[]);
    };

    const handlePriceCommit = (_: Event | React.SyntheticEvent<Element, Event>, newValue: number | number[]) => {
        onFilterChange?.({
            ...activeFilters,
            minPrice: (newValue as number[])[0],
            maxPrice: (newValue as number[])[1],
        });
    };

    const handleReleaseDateToChange = (value: string) => {
        setReleaseDateTo(value);
        onFilterChange?.({ ...activeFilters, releaseDateTo: value });
    };

    if (loading) return <p>Loading...</p>;

    const getCategoryIcon = (name: string) => {
        if (name.toLowerCase() === "album") return <Disc3 className="mr-1" size={16} />;
        if (name.toLowerCase() === "accessory") return <Sparkle className="mr-1" size={16} />;
        return null;
    };

    return (
        <aside className="border rounded-xl p-4 bg-white shadow-sm text-sm border-gray-200">
            {/* DANH MỤC */}
            <div className="mt-2 mb-1 flex items-center gap-2">
                <h3 className="font-semibold m-0">DANH MỤC</h3>
                <span className="flex-1 h-px bg-gray-300"></span>
                <Tooltip title="Xóa lọc danh mục" arrow>
                    <button
                        className="flex items-center text-sm font-medium transition duration-150 text-gray-700 hover:text-rose-300"
                        onClick={() => {
                            onFilterChange?.({
                                ...activeFilters,
                                categoryName: undefined,
                                format: undefined,
                            });
                        }}
                    >
                        <X size={20} />
                    </button>
                </Tooltip>

            </div>

            <List>
                {categories.map((cat) => {
                    const isOpen = openCategories[cat.id] ?? true;
                    return (
                        <div key={cat.id}>
                            <ListItemButton className="justify-between">
                                <Link
                                    href={createUrl({ categoryName: cat.name })}
                                    className={`flex-1 flex items-center font-semibold ${activeCategory === cat.name ? "text-dark-pink" : "text-gray-800"
                                        }`}
                                >
                                    {getCategoryIcon(cat.name)}
                                    <span>{cat.name}</span>
                                </Link>
                                {cat.formats.length > 0 && (
                                    <button onClick={() => toggleCategory(cat.id)}>
                                        {isOpen ? <ExpandLess /> : <ExpandMore />}
                                    </button>
                                )}
                            </ListItemButton>

                            <Collapse in={isOpen} timeout="auto" unmountOnExit>
                                <List component="div" disablePadding className="pl-6">
                                    {cat.formats.map((format) => (
                                        <ListItemButton key={format} className="py-1">
                                            <Link
                                                href={createUrl({ categoryName: cat.name, format })}
                                                className={`block w-full text-sm ml-5 transition duration-150 ${activeCategory === cat.name &&
                                                    activeFormat?.toLowerCase() === format.toLowerCase()
                                                    ? "text-dark-pink"
                                                    : "hover:text-rose-300"
                                                    }`}
                                            >
                                                {format}
                                            </Link>
                                        </ListItemButton>
                                    ))}
                                </List>
                            </Collapse>
                        </div>
                    );
                })}
            </List>

            {/* Bộ lọc ca sĩ */}
            <div className="mb-4 flex items-center gap-2">
                <h3 className="font-semibold m-0">BỘ LỌC</h3>
                <span className="flex-1 h-px bg-gray-300"></span>
                <Tooltip title="Xóa bộ lọc" arrow>
                    <button
                        className="text-gray-700 hover:text-rose-300"
                        onClick={() => {
                            setSelectedArtist("");
                            setPriceRange([0, 2000000]);
                            setReleaseDateTo("");
                            onFilterChange?.({
                                ...activeFilters,
                                artistSlug: undefined,
                                minPrice: undefined,
                                maxPrice: undefined,
                                releaseDateTo: undefined,
                            });
                        }}
                    >
                        <X size={20} />
                    </button>
                </Tooltip>
            </div>
            <Autocomplete
                options={artists}
                getOptionLabel={(option) => option.name}
                value={artists.find((a) => a.slug === selectedArtist) || null}
                onChange={(_, newValue) => handleArtistChange(newValue ? newValue.slug : "")}
                renderInput={(params) => (
                    <TextField
                        {...params}
                        label="Chọn nghệ sĩ"
                        size="small"
                        fullWidth
                        sx={{
                            "& .MuiOutlinedInput-root": {
                                "& fieldset": {
                                    borderColor: "#E5E7EB",
                                },
                                "&:hover fieldset": {
                                    borderColor: "#C26C85",
                                },
                                "&.Mui-focused fieldset": {
                                    borderColor: "#C26C85",
                                },
                            },
                            "& .MuiInputLabel-root": {
                                color: "#6B7280",
                            },
                            "& .MuiInputLabel-root.Mui-focused": {
                                color: "#C26C85",
                            },
                        }}
                    />
                )}
                clearOnEscape
            />

            {/* Bộ lọc giá */}
            <div className="mt-4 mb-2">
                <Typography gutterBottom>Giá: {priceRange[0]} - {priceRange[1]}</Typography>
                <Slider
                    value={priceRange}
                    min={0}
                    max={2000000}
                    step={100000}
                    onChange={handlePriceChange}
                    onChangeCommitted={handlePriceCommit}
                    valueLabelDisplay="auto"
                    sx={{
                        color: "#C26C85",
                        "& .MuiSlider-thumb": {
                            backgroundColor: "#C26C85",
                        },
                        "& .MuiSlider-track": {
                            backgroundColor: "#C26C85",
                        },
                        "& .MuiSlider-rail": {
                            opacity: 0.3,
                            backgroundColor: "#C26C85",
                        },
                    }}
                />

            </div>

            {/* Bộ lọc ngày phát hành (chỉ đến) */}
            <div className="mt-4 mb-2">
                <TextField
                    fullWidth
                    size="small"
                    label="Ngày phát hành đến"
                    type="date"
                    value={releaseDateTo}
                    onChange={(e) => handleReleaseDateToChange(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                    sx={{
                        "& .MuiOutlinedInput-notchedOutline": {
                            borderColor: "#E5E7EB",
                        },
                        "&:hover .MuiOutlinedInput-notchedOutline": {
                            borderColor: "#C26C85",
                        },
                        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                            borderColor: "#C26C85",
                        },
                        "& .MuiInputLabel-root": {
                            color: "#6B7280",
                        },
                        "& .MuiInputLabel-root.Mui-focused": {
                            color: "#C26C85",
                        },
                    }}
                />
            </div>
        </aside>
    );
}
