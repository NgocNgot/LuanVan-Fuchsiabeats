"use client";
import React from "react";
import Image from "next/image"; // Dùng cho logo
import Link from "next/link"; // Dùng cho các link điều hướng

export default function Footer() {
    return (
        // mt-16 là một giá trị chuẩn của Tailwind, gần với mt-15 của bạn
        <footer className="mt-15">

            {/* Phần nội dung chính của Footer (màu hồng nhạt) */}
            <div className="bg-rose-50 text-gray-800 py-6 px-8">
                <div className="container mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">

                    {/* Column 1: Logo */}
                    <div className="flex items-start justify-center md:justify-start">
                        <Image
                            src="https://pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev/Logo.png"
                            alt="Fuchsia Beats Logo"
                            width={220}
                            height={100}
                            className="object-contain"
                        />
                    </div>

                    {/* Column 2: Chính sách mua hàng */}
                    <div>
                        <h3 className="font-rowdies text-dark-pink mb-2">
                            CHÍNH SÁCH MUA HÀNG
                        </h3>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link href="/" className="hover:text-rose-300 transition-colors">
                                    Điều khoản giao dịch
                                </Link>
                            </li>
                            <li>
                                <Link href="/" className="hover:text-rose-300 transition-colors">
                                    Chính sách thanh toán
                                </Link>
                            </li>
                            <li>
                                <Link href="/" className="hover:text-rose-300 transition-colors">
                                    Chính sách giao hàng
                                </Link>
                            </li>
                            <li>
                                <Link href="/" className="hover:text-rose-300 transition-colors">
                                    Chính sách bảo mật
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Column 3: Sản phẩm */}
                    <div>
                        <h3 className="font-rowdies text-dark-pink mb-2">
                            SẢN PHẨM
                        </h3>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link href="/shop?" className="hover:text-rose-300 transition-colors">
                                    Cửa hàng
                                </Link>
                            </li>
                            <li>
                                <Link href="/shop?categoryName=Album" className="hover:text-rose-300 transition-colors">
                                    Album
                                </Link>
                            </li>
                            <li>
                                <Link href="/shop?categoryName=Accessory" className="hover:text-rose-300 transition-colors">
                                    Phụ kiện
                                </Link>
                            </li>
                            <li>
                                <Link href="/shop?categoryName=Event" className="hover:text-rose-300 transition-colors">
                                    Sự kiện
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Column 4: Liên hệ */}
                    <div>
                        <h3 className="font-rowdies text-dark-pink mb-2">
                            LIÊN HỆ
                        </h3>
                        <div className="space-y-4 text-sm">
                            <div>
                                <p className="font-semibold">Hỗ trợ khách hàng</p>
                                <a href="mailto:fuchsia_cskh@gmail.com" className="text-dark-pink hover:underline break-all">
                                    fuchsia_cskh@gmail.com
                                </a>
                            </div>
                            <div>
                                <p className="font-semibold">Liên hệ hợp tác</p>
                                <a href="mailto:fuchsia_contact@gmail.com" className="text-dark-pink hover:underline break-all">
                                    fuchsia_contact@gmail.com
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Thanh Copyright (màu hồng đậm) */}
            <div className="py-2.5 bg-dark-pink text-white text-center text-sm">
                <p>Copyright © 2025 - Bản quyền thuộc về Fuchsia Beats</p>
            </div>
        </footer>
    );
}