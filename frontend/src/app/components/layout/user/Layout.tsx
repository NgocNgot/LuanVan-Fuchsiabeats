"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import LoginModal from "./LoginModal";
import RegisterModal from "./RegisterModal";

export default function Layout({ children }: { children: React.ReactNode }) {
    const [showNavbar, setShowNavbar] = useState(true);
    const [lastScrollY, setLastScrollY] = useState(0);

    const [showLogin, setShowLogin] = useState(false);
    const [openRegister, setShowRegister] = useState(false);

    const pathname = usePathname();
    const isAdminPage = pathname.startsWith("/admin");

    // Navbar scroll config
    useEffect(() => {
        if (isAdminPage) return;
        const handleScroll = () => {
            if (window.scrollY > lastScrollY) {
                setShowNavbar(false);
            } else {
                setShowNavbar(true);
            }
            setLastScrollY(window.scrollY);
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, [lastScrollY, isAdminPage]);
    useEffect(() => {
        const handleCartUpdate = (event: Event) => {
            const customEvent = event as CustomEvent<{ openPopover?: boolean }>;
            if (customEvent.detail?.openPopover) {
                setShowNavbar((prevShow) => {
                    // Nếu Navbar đang ẩn
                    if (!prevShow) {
                        setTimeout(() => {
                            window.dispatchEvent(new CustomEvent('cartUpdated', { detail: { openPopover: true } }));
                        }, 100);
                        return true;
                    }
                    return true;
                });
                setLastScrollY(window.scrollY);
            }
        };

        window.addEventListener("cartUpdated", handleCartUpdate);
        return () => window.removeEventListener("cartUpdated", handleCartUpdate);
    }, []);
    if (isAdminPage) {
        return <>{children}</>;
    }

    return (
        <>
            {/* Navbar */}
            <AnimatePresence>
                {showNavbar && (
                    <motion.div
                        key="navbar"
                        initial={{ y: -80, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -80, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="fixed top-0 left-0 w-full z-50"
                    >
                        <Navbar onLoginClick={() => setShowLogin(true)} />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Login + Register Modal */}
            <LoginModal
                open={showLogin}
                onClose={() => setShowLogin(false)}
                onOpenRegister={() => setShowRegister(true)}
            />
            <RegisterModal
                open={openRegister}
                onClose={() => setShowRegister(false)}
                onOpenLogin={() => setShowLogin(true)}
            />

            {/* Nội dung trang */}
            <div className="pt-16 md:pt-20">{children}</div>
            <Footer />
        </>
    );
}
