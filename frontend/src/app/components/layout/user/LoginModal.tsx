"use client";

import {
    Dialog,
    FormLabel,
    DialogContent,
    Button,
    IconButton,
    InputAdornment,
    TextField, Box
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Image from "next/image";
import { login } from "@/api/auth";
import Cookies from "js-cookie";

interface LoginModalProps {
    open: boolean;
    onClose: () => void;
    onOpenRegister: () => void;
}

export default function LoginModal({ open, onClose, onOpenRegister }: LoginModalProps) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [errorMesage, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useAuth();
    const router = useRouter();

    const handleLogin = async () => {
        setIsLoading(true);
        setError("");
        try {
            const trimmedEmail = email.trim();
            const normalizedEmail = trimmedEmail.includes("@")
                ? trimmedEmail
                : `${trimmedEmail}@gmail.com`;
            const response: any = await login({ email: normalizedEmail, password });
            console.log("Đăng nhập thành công.");

            const roleData = response?.user?.role || response?.data?.user?.role;
            const userRole = (typeof roleData === 'object' && roleData !== null) ? roleData.name : roleData;
            if (["ADMIN", "STAFF", "MANAGER"].includes(userRole)) {
                router.push("/admin");
            }
            onClose();
        } catch (err: any) {
            const msg = err.response?.data?.message || "";
            if (msg === "Email không tồn tại") {
                setError("Không tìm thấy tài khoản");
            } else if (msg === "Sai mật khẩu") {
                setError("Sai mật khẩu");
            } else if (msg.includes("Vô hiệu hóa")) {
                setError("Tài khoản của bạn đã bị vô hiệu hóa.");
            } else {
                setError("Đăng nhập thất bại, vui lòng thử lại.");
                console.error("Login error:", msg);
            }
        }
        finally { setIsLoading(false); }
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: "16px",
                    backgroundColor: "white",
                    overflow: "hidden",
                    width: "100%",
                    maxWidth: { xs: "95%", md: 800 },
                    mx: "auto",
                },
            }}
            BackdropProps={{
                className: "bg-black/30 backdrop-blur-sm",
            }}
        >
            <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 30, scale: 0.95 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} // Hiệu ứng easeOutCubic mượt mà
                className="flex flex-col md:flex-row min-h-[300px] md:h-[420px]" // Chiều cao cố định để ảnh đẹp hơn trên desktop
            >
                <Box sx={{ display: { xs: 'none', md: 'block' }, width: { md: '40%' }, position: 'relative' }}>
                    <Image
                        src="https://pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev/login-register-form.png"
                        alt="Login Visual"
                        fill
                        sizes="(max-width: 768px) 0vw, 50vw"
                        className="object-cover"
                        priority
                    />
                </Box>
                <div className="flex-1 flex flex-col justify-center relative bg-white">
                    {/* Title */}
                    <h2 className="text-center font-rowdies pt-8 text-3xl text-gray-800">
                        Đăng nhập
                    </h2>

                    <DialogContent>
                        <div className="flex flex-col pt-4">
                            {/* Email */}
                            <div className="pb-4">
                                <FormLabel>Email</FormLabel>
                                <TextField
                                    placeholder="Nhập email"
                                    type="text"
                                    fullWidth
                                    size="small"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    InputProps={{
                                        sx: { borderRadius: "8px" },
                                        endAdornment: !email.includes("@") ? (
                                            <InputAdornment position="end">
                                                @gmail.com
                                            </InputAdornment>
                                        ) : undefined,
                                    }}
                                    FormHelperTextProps={{
                                        sx: { minHeight: "20px", marginLeft: 0 },
                                    }}
                                    sx={{
                                        "& .MuiOutlinedInput-root": {
                                            "&.Mui-focused fieldset": {
                                                borderColor: "#c26c85",
                                            },
                                        },
                                        "& .MuiInputLabel-root.Mui-focused": {
                                            color: "#c26c85",
                                        },
                                    }}
                                />
                            </div>

                            {/* Password */}
                            <div className="pb-6">
                                <FormLabel>Mật khẩu</FormLabel>
                                <TextField
                                    placeholder="Nhập mật khẩu"
                                    type={showPassword ? "text" : "password"}
                                    fullWidth
                                    size="small"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    InputProps={{
                                        sx: { borderRadius: "8px" },
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    edge="end"
                                                >
                                                    {showPassword ? <VisibilityOff /> : <Visibility />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                    sx={{
                                        "& .MuiOutlinedInput-root": {
                                            "&.Mui-focused fieldset": {
                                                borderColor: "#c26c85",
                                            },
                                        },
                                        "& .MuiInputLabel-root.Mui-focused": {
                                            color: "#c26c85",
                                        },
                                    }}
                                />
                                <span className="justify-between text-pink text-sm mt-1">{errorMesage}</span>
                            </div>


                            {/* Button Đăng nhập */}
                            <Button variant="contained"
                                fullWidth
                                sx={{
                                    py: 1,
                                    borderRadius: "8px",
                                    backgroundColor: "#c26c85",
                                    "&:hover": {
                                        backgroundColor: "#fb7185"
                                    },
                                }}
                                onClick={handleLogin}
                            >
                                ĐĂNG NHẬP
                            </Button>

                            <span className="text-gray-800 text-sm text-center pt-6">
                                Bạn chưa có tài khoản?
                                <span
                                    onClick={() => {
                                        onClose();
                                        onOpenRegister();
                                    }}
                                    className="ml-1 text-dark-pink font-semibold text-sm hover:text-rose-400">
                                    Đăng ký
                                </span>
                            </span>
                        </div>
                    </DialogContent>
                </div>
            </motion.div>
        </Dialog>
    );
}
