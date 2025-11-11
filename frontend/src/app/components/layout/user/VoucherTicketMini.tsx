"use client";

import React, { useState } from "react";
import { Copy, Check, Gift } from "lucide-react";
import { motion } from "framer-motion";
import { Voucher } from "@/types/Voucher";

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
    }).format(amount);
};

interface VoucherTicketMiniProps {
    voucher: Voucher;
}

const VoucherTicketMini: React.FC<VoucherTicketMiniProps> = ({ voucher }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(voucher.voucherCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error("Copy failed:", err);
        }
    };

    const discountText =
        voucher.discountType === "PERCENT"
            ? `Giảm ${voucher.discountValue}%`
            : `Giảm ${formatCurrency(voucher.discountValue)}`;

    return (
        <motion.div
            className="flex items-center gap-3 bg-rose-50 border border-dark-pink rounded-xl p-3 shadow-sm"
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 250 }}
        >
            {/* Icon */}
            <div className="bg-dark-pink p-2 rounded-lg">
                <Gift className="w-4 h-4 text-white" />
            </div>

            {/* Nội dung */}
            <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-800 truncate">
                    {discountText}
                </p>
                <p className="text-xs text-gray-600 line-clamp-2">{voucher.description}</p>
            </div>

            {/* Nút copy */}
            <button
                onClick={handleCopy}
                className=" hover:text-rose-300 text-gray-500 px-2 py-2 rounded-md transition-all"
                title="Sao chép mã"
            >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
        </motion.div>
    );
};

export default VoucherTicketMini;
