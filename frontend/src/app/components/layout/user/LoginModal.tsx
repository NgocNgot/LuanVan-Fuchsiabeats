"use client";

import {
    Dialog,
    FormLabel,
    DialogContent,
    Button,
    IconButton,
    InputAdornment,
    TextField
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { login, googleLoginWithToken } from "@/api/auth";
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

    const [passwordError, setPasswordError] = useState("");

    const [googleReady, setGoogleReady] = useState(false);
    useEffect(() => {
        // nếu đã có script, init luôn
        const initGoogle = () => {
            const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
            if (!clientId || !(window as any).google) return;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (window as any).google.accounts.id.initialize({
                client_id: clientId,
                callback: handleCredentialResponse,
            });
            setGoogleReady(true);
        };

        if ((window as any).google) {
            initGoogle();
            return;
        }

        const script = document.createElement("script");
        script.src = "https://accounts.google.com/gsi/client";
        script.async = true;
        script.defer = true;
        script.onload = () => initGoogle();
        document.head.appendChild(script);

        return () => {
        };
    }, []);

    // callback Google trả về credential (ID token)
    const handleCredentialResponse = async (response: any) => {
        try {
            const tokenId = response?.credential;
            if (!tokenId) throw new Error("Google credential missing");
            const res = await googleLoginWithToken(tokenId);
            if (res?.token) localStorage.setItem("token", res.token);
            onClose();
        } catch (err: any) {
            console.error("Google login error:", err?.response?.data || err.message);
        }
    };

    const handleGoogleButton = () => {
        if (!(window as any).google) {
            alert("Google script chưa nạp xong, thử lại sau.");
            return;
        }
        (window as any).google.accounts.id.prompt();
    };
    const handleLogin = async () => {
        setIsLoading(true);
        setError("");
        try {
            await login({ email: `${email}@gmail.com`, password });

            console.log("Đăng nhập thành công, modal sẽ đóng.");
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
            maxWidth="xs"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: "16px",
                    backgroundColor: "white",
                    width: "100%",
                    maxWidth: {
                        xs: "90%",
                        sm: 400,
                        md: 480,
                    },
                    mx: "auto",
                },
            }}
            BackdropProps={{
                className: "bg-black/30 backdrop-blur-sm",
            }}
        >
            <div className="relative">
                {/* Title */}
                <h2 className="text-center font-rowdies pt-8 text-3xl text-gray-800">
                    Đăng nhập
                </h2>

                <DialogContent>
                    <div className="flex flex-col px-4">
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
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            @gmail.com
                                        </InputAdornment>
                                    ),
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
                        <div className="pb-4">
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
                            {/* Error + Quên mật khẩu */}
                            <div className="flex justify-between items-center text-sm min-h-[20px] px-1 mt-1.5">
                                <span className="text-pink">{errorMesage}</span>
                                <span className="text-dark-pink font-medium hover:text-rose-400 cursor-pointer">
                                    Quên mật khẩu?
                                </span>
                            </div>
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
                        <span className="text-gray-800 text-sm text-center py-2">_hoặc_</span>
                        {/* Button Google */}
                        <button
                            className="w-full bg-white text-gray-800 border border-dark-pink font-medium py-2 rounded-lg hover:bg-rose-400 transition-colors"
                            onClick={handleGoogleButton}
                        >
                            Đăng nhập bằng Google
                        </button>
                        <span className="text-gray-800 text-sm text-center pt-4">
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
        </Dialog>
    );
}
