"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";

import { Product } from "@/types/Product";
import { fetchProducts, searchProducts, ProductFilters } from "@/api/products";
import FilterSidebar from "./FilterSidebar";
import { VoucherList } from "@/app/components/layout/user/VoucherTicket";
import ProductCard from "@/app/components/layout/user/ProductCard";
import Breadcrumb from "../components/layout/user/Breadcrumb";

import { Grid, Pagination, CircularProgress } from "@mui/material";
import ClearOutlinedIcon from '@mui/icons-material/ClearOutlined';

function ShopContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, [searchParams]);
    const [sortOption, setSortOption] = useState("newest");

    const categoryName = searchParams.get("categoryName");
    const format = searchParams.get("format");
    const artistSlug = searchParams.get("artistSlug");
    const releaseDateTo = searchParams.get("releaseDateTo");
    const minPrice = searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined;
    const maxPrice = searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined;
    const q = searchParams.get("q");

    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const productsPerPage = 20;

    const fetchAndSetProducts = async (filters: ProductFilters & { artistSlug?: string | null; q?: string | null }) => {
        setLoading(true);
        setCurrentPage(1);
        try {
            let data: Product[] = [];
            if (filters.q) {
                data = await searchProducts(filters.q, true);
            } else {
                data = await fetchProducts({ ...filters, published: true, releaseDateFrom: "2014-01-01" });
            }
            // Mặc định sắp theo Mới nhất
            data.sort((a, b) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime());
            setProducts(data);
        } catch (err) {
            console.error("Error loading products:", err);
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAndSetProducts({ categoryName, format, artistSlug, minPrice, maxPrice, releaseDateTo, q });
    }, [categoryName, format, artistSlug, minPrice, maxPrice, releaseDateTo, q]);

    const handleFilterChange = (filters: ProductFilters & { artistSlug?: string | null }) => {
        const params = new URLSearchParams();
        if (filters.categoryName) params.set("categoryName", filters.categoryName);
        if (filters.format) params.set("format", filters.format);
        if (filters.artistSlug) params.set("artistSlug", filters.artistSlug);
        if (filters.minPrice != null) params.set("minPrice", filters.minPrice.toString());
        if (filters.maxPrice != null) params.set("maxPrice", filters.maxPrice.toString());
        if (filters.releaseDateTo) params.set("releaseDateTo", filters.releaseDateTo);

        router.replace(`/shop?${params.toString()}`);
        fetchAndSetProducts(filters);
    };

    const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const value = e.target.value;
        setSortOption(value);

        const sortedProducts = [...products];
        switch (value) {
            case "newest":
                sortedProducts.sort((a, b) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime());
                break;
            case "oldest":
                sortedProducts.sort((a, b) => new Date(a.releaseDate).getTime() - new Date(b.releaseDate).getTime());
                break;
            case "price-asc":
                sortedProducts.sort((a, b) => a.price - b.price);
                break;
            case "price-desc":
                sortedProducts.sort((a, b) => b.price - a.price);
                break;
            case "a-z":
                sortedProducts.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case "z-a":
                sortedProducts.sort((a, b) => b.name.localeCompare(a.name));
                break;
            default:
                break;
        }
        setProducts(sortedProducts);
    };

    const totalPages = Math.ceil(products.length / productsPerPage);
    const currentProducts = products.slice((currentPage - 1) * productsPerPage, currentPage * productsPerPage);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.07,
            },
        },
    };
    const itemVariants = {
        hidden: { opacity: 0, y: 30 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" as const } },
        exit: { opacity: 0, y: 20, transition: { duration: 0.3 } },
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pb-10 text-gray-800">
            <Breadcrumb items={[{ name: "Cửa hàng", href: "/shop" }]} />
            <Grid container spacing={3} className="pt-3">
                <Grid size={{ xs: 12, md: 3 }}>

                    <FilterSidebar
                        activeFilters={{ categoryName, format, artistSlug, minPrice, maxPrice, releaseDateTo }}
                        onFilterChange={handleFilterChange}
                    />


                    <div className="mt-6 md:mt-10">
                        <VoucherList />
                    </div>

                </Grid>
                <Grid size={{ xs: 12, md: 9 }}>
                    <div
                        className={clsx(
                            "flex flex-wrap items-center gap-2 mb-4",
                            q ? "justify-between" : "justify-end"
                        )}
                    >
                        {q && (
                            <div className="flex items-center space-x-2">
                                <h2 className="text-lg font-semibold">
                                    Kết quả tìm kiếm:
                                    <span className="text-dark-pink font-medium ml-2">"{q}"</span>
                                </h2>
                                <button
                                    onClick={() => {
                                        const params = new URLSearchParams(searchParams.toString());
                                        params.delete("q");
                                        router.replace(`/shop?${params.toString()}`);
                                    }}
                                    className="ml-1 p-1 rounded-full text-gray-500 hover:text-rose-300 transition duration-200"
                                    title="Xóa tìm kiếm"
                                >
                                    <ClearOutlinedIcon fontSize="small" />
                                </button>
                            </div>
                        )}
                        <div className="flex items-center space-x-2">
                            <label htmlFor="sort" className="text-gray-800 text-sm font-medium">Sắp xếp theo</label>
                            <select
                                id="sort"
                                value={sortOption}
                                onChange={handleSortChange}
                                className="border border-gray-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-rose-300"
                            >
                                <option value="newest">Mới nhất</option>
                                <option value="oldest">Cũ nhất</option>
                                <option value="price-asc">Giá tăng dần</option>
                                <option value="price-desc">Giá giảm dần</option>
                                <option value="a-z">Từ A-Z</option>
                                <option value="z-a">Từ Z-A</option>
                            </select>
                        </div>
                    </div>

                    {loading ? (
                        <div className="text-center py-10 text-gray-500">Đang tải...</div>
                    ) : products.length === 0 ? (
                        <div className="text-center py-10 text-gray-500">Không tìm thấy sản phẩm.</div>
                    ) : (
                        <>
                            <motion.div
                                layout
                                variants={containerVariants}
                                initial="hidden"
                                animate="visible"
                                exit="hidden"
                                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4"
                            >
                                <AnimatePresence>
                                    {currentProducts.map((p) => (
                                        <motion.div key={p.id} variants={itemVariants} layout>
                                            <ProductCard product={p} />
                                        </motion.div>

                                    ))}
                                </AnimatePresence>
                            </motion.div>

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
                        </>
                    )}
                </Grid>
            </Grid>
        </div>
    );
}

export default function ShopPage() {
    return (
        <Suspense fallback={
            <div className="flex justify-center items-center min-h-[400px]">
                <CircularProgress sx={{ color: "#C26C85" }} />
            </div>
        }>
            <ShopContent />
        </Suspense>
    );
}
