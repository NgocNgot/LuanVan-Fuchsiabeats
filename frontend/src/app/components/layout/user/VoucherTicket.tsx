"use client";

import React, { useState, useEffect } from "react";
import { Copy, Gift, Check, X } from "lucide-react";
import { Voucher } from "@/types/Voucher";
import { fetchVouchers } from "@/api/vouchers";
import { motion, AnimatePresence } from "framer-motion";
import VoucherTicketMini from "@/app/components/layout/user/VoucherTicketMini";

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
    }).format(amount);
};

interface VoucherTicketProps {
    voucher: Voucher;
}

const VoucherTicket: React.FC<VoucherTicketProps> = ({ voucher }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(voucher.voucherCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error("Failed to copy:", err);
        }
    };

    // Xử lý hiển thị giảm giá
    const discountText =
        voucher.discountType === "PERCENT"
            ? `Giảm ${voucher.discountValue}%`
            : `Giảm ${formatCurrency(voucher.discountValue)}`;

    const expiryDate = new Date(voucher.endDate).toLocaleDateString("vi-VN");

    return (
        <motion.div
            className="relative overflow-hidden cursor-pointer"
            whileHover={{ y: -5, scale: 1.02 }}
            transition={{ type: "spring", stiffness: 300 }}
        >
            {/* Ticket shape background */}
            <div className="relative bg-gradient-to-r from-rose-50 to-rose-50 rounded-lg border-2 border-dashed border-dark-pink">
                <div className="absolute -left-3 top-1/2 transform -translate-y-1/2 w-6 h-6 bg-white rounded-full border-2 border-dashed border-dark-pink"></div>
                <div className="absolute -right-3 top-1/2 transform -translate-y-1/2 w-6 h-6 bg-white rounded-full border-2 border-dashed border-dark-pink"></div>

                <div className="p-4">
                    {/* Header */}
                    <div className="flex items-center gap-2 mb-3">
                        <div className="bg-rose-400 p-1.5 rounded-lg">
                            <Gift className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-sm font-semibold text-gray-700">
                            {discountText}
                        </span>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-gray-600 mb-3 line-clamp-2">
                        {voucher.description}
                    </p>

                    {/* Code section */}
                    <div className="flex items-center gap-2">
                        <div className="flex-1 bg-white border-2 border-rose-300 rounded-lg px-3 py-1.5 font-mono text-sm font-bold text-gray-800">
                            {voucher.voucherCode}
                        </div>
                        <button
                            onClick={handleCopy}
                            className="bg-rose-300 hover:bg-rose-300 text-white p-2 rounded-lg transition-colors"
                            title="Sao chép mã"
                            aria-label={
                                copied ? "Đã sao chép" : "Sao chép mã voucher"
                            }
                        >
                            {copied ? (
                                <Check className="w-4 h-4" />
                            ) : (
                                <Copy className="w-4 h-4" />
                            )}
                        </button>
                    </div>

                    {/* Footer info */}
                    <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
                        <span>
                            Đơn tối thiểu: {formatCurrency(voucher.minOrderAmount)}
                        </span>
                        <span>HSD: {expiryDate}</span>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export const VoucherList: React.FC = () => {
    const [vouchers, setVouchers] = useState<Voucher[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadVouchers = async () => {
            try {
                setLoading(true);
                const allVouchers = await fetchVouchers();
                const activeVouchers = allVouchers.filter(
                    (v) =>
                        v.isActive &&
                        new Date(v.endDate) > new Date() &&
                        v.usedCount < v.usageLimit
                );

                setVouchers(activeVouchers);
            } catch (error) {
                console.error("Failed to fetch vouchers:", error);
            } finally {
                setLoading(false);
            }
        };

        setTimeout(loadVouchers, 500);
    }, []);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1, // Mỗi ticket xuất hiện cách nhau 0.1s
            },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, x: -30 }, // Xuất hiện từ bên trái
        visible: { opacity: 1, x: 0 },
    };

    if (loading) {
        return (
            <div className="text-center text-sm text-gray-500">
                Đang tải mã giảm giá...
            </div>
        );
    }

    if (vouchers.length === 0) {
        return (
            <div className="text-center text-sm text-gray-500">
                Chưa có mã giảm giá nào.
            </div>
        );
    }

    return (
        <div>
            <h2 className="font-bold text-gray-800 mb-3 text-lg flex items-center gap-2">
                <Gift className="w-6 h-6 text-dark-pink" />
                Mã Giảm Giá
            </h2>
            <motion.div
                className="flex flex-col gap-4"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                {vouchers.map((voucher) => (
                    <motion.div key={voucher.id} variants={itemVariants}>

                        <VoucherTicket voucher={voucher} />
                    </motion.div>

                ))}
            </motion.div>

        </div>
    );
};

export const ProductPageVoucher: React.FC = () => {
    const [voucher, setVoucher] = useState<Voucher | null>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const loadVoucher = async () => {
            try {
                const allVouchers = await fetchVouchers();
                const activeVouchers = allVouchers.filter(
                    (v) =>
                        v.isActive &&
                        new Date(v.endDate) > new Date() &&
                        v.usedCount < v.usageLimit
                );

                const sortedVouchers = activeVouchers.sort(
                    (a, b) =>
                        new Date(b.createdAt).getTime() -
                        new Date(a.createdAt).getTime()
                );

                const newestVoucher =
                    sortedVouchers.length > 0 ? sortedVouchers[0] : null;

                if (newestVoucher) {
                    setVoucher(newestVoucher);
                    setIsVisible(true);
                }
            } catch (error) {
                console.error("Failed to fetch newest voucher:", error);
            }
        };
        setTimeout(loadVoucher, 1000);
    }, []);

    return (
        <AnimatePresence>
            {isVisible && voucher && (
                <motion.div
                    className="fixed bottom-10 right-10 z-[9999]"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, height: 0 }}
                    transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 30,
                    }}
                >
                    {/* Nút Tắt (X) */}
                    <motion.button
                        onClick={() => setIsVisible(false)}
                        className="absolute -top-2 -right-2 z-30 bg-white rounded-full p-1 shadow-lg text-gray-600 hover:text-gray-900 hover:scale-110 transition-all"
                        aria-label="Đóng"
                        whileHover={{ rotate: 90 }}
                    >
                        <X size={18} />
                    </motion.button>
                    <VoucherTicketMini voucher={voucher} />
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default VoucherTicket;