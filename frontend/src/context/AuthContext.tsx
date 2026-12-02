// src/context/AuthContext.tsx
"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import Cookies from "js-cookie";
import { getCurrentUser, login as apiLogin } from "@/api/auth";
import { getCustomerIdFromToken } from "@/api/customers";
import { syncLocalCart } from "@/api/carts";
import { User } from "@/types/User";

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    login: (credentials: any) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Hàm kiểm tra token khi trang được tải lần đầu
    useEffect(() => {
        const checkUserStatus = async () => {
            const token = Cookies.get("token") || localStorage.getItem("token");
            if (token) {
                try {
                    const res = await getCurrentUser(token);
                    setUser(res.user);
                } catch (error) {
                    console.error("Token không hợp lệ, đang đăng xuất...", error);
                    logout();
                }
            }
            setIsLoading(false);
        };
        checkUserStatus();
    }, []);

    const login = async (credentials: any) => {
        try {
            const res = await apiLogin(credentials);
            if (res?.token) {
                localStorage.setItem("token", res.token);
                Cookies.set("token", res.token, {
                    expires: 7,
                    sameSite: "lax",
                    secure: window.location.protocol === "https:",
                });

                // Đồng bộ giỏ hàng
                const localCartString = localStorage.getItem("cart");
                if (localCartString) {
                    const localCart = JSON.parse(localCartString);
                    if (localCart.length > 0) {
                        console.log("Bắt đầu đồng bộ giỏ hàng sau khi đăng nhập...");
                        const customerId = await getCustomerIdFromToken(res.token);
                        await syncLocalCart(customerId, localCart, res.token);
                        localStorage.removeItem("cart");
                    }
                }

                const userData = await getCurrentUser(res.token);
                setUser(userData.user);
            }
            return res;
        } catch (error) {
            console.error("Lỗi trong quá trình đăng nhập/đồng bộ:", error);
            throw error;
        }
    };

    const logout = () => {
        localStorage.removeItem("token");
        Cookies.remove("token", { path: "/" });
        setUser(null);
        window.location.href = "/";
    };

    return (
        <AuthContext.Provider value={{ user, isLoading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};