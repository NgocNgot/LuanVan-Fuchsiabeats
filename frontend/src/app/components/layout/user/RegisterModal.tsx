"use client";

import {
    Dialog,
    DialogContent,
    TextField,
    MenuItem,
    Box,
    Button,
    IconButton,
    InputAdornment,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { motion } from "framer-motion";
import { useState } from "react";
import Image from "next/image";
import { register, login } from "@/api/auth";
import { useAuth } from "@/context/AuthContext";

interface RegisterModalProps {
    open: boolean;
    onClose: () => void;
    onOpenLogin: () => void;
}

export default function RegisterModal({
    open,
    onClose,
    onOpenLogin,
}: RegisterModalProps) {
    const { login: contextLogin } = useAuth();
    // State cho input
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [birthdate, setBirthdate] = useState("");
    const [gender, setGender] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");

    const validatePhone = (phone: string) => {
        const regex = /^(03|05|07|08|09)\d{8}$/;
        return regex.test(phone);
    };

    const handleSubmit = async () => {
        setError("");
        if (!name.trim()) {
            setError("Họ và tên không được để trống");
            return;
        } else if (!phone.trim()) {
            setError("Số điện thoại không được để trống");
            return;
        } else if (!validatePhone(phone)) {
            setError("Số điện thoại không hợp lệ");
            return;
        } else if (!email.trim() || !email.trim().split("@")[0]) {
            setError("Email không được để trống");
            return;
        } else if (!password) {
            setError("Mật khẩu không được để trống");
            return;
        } else if (password.length < 6) {
            setError("Mật khẩu phải có ít nhất 6 ký tự");
            return;
        } else if (!confirmPassword) {
            setError("Vui lòng nhập lại mật khẩu");
            return;
        } else if (password !== confirmPassword) {
            setError("Mật khẩu nhập lại không khớp");
            return;
        }
        try {
            const trimmedEmail = email.trim();
            const normalizedEmail = trimmedEmail.includes("@")
                ? trimmedEmail
                : `${trimmedEmail}@gmail.com`;
            await register({
                name, phone, email: normalizedEmail, password, gender, birthdate,
            });
            await contextLogin({
                email: normalizedEmail,
                password
            });
            console.log("Đăng ký và đăng nhập thành công");
            onClose();
        } catch (err: any) {
            const msg = err.response?.data?.message;
            if (msg === "Email đã tồn tại") {
                setError("Tài khoản đã tồn tại");
            } else {
                setError("Đăng ký thất bại, vui lòng thử lại");
            }
        }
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
            BackdropProps={{ className: "bg-black/30 backdrop-blur-sm" }}
        >
            <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 30, scale: 0.95 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col md:flex-row min-h-[300px] md:h-[420px]"
            >
                <Box sx={{ display: { xs: 'none', md: 'block' }, width: { md: '40%' }, position: 'relative' }}>
                    <Image
                        src="https://pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev/login-register-form.png"
                        alt="Register image"
                        fill
                        sizes="(max-width: 768px) 0vw, 50vw"
                        className="object-cover"
                        priority
                    />
                </Box>
                <div className="flex-1 flex flex-col justify-center relative bg-white">
                    {/* Title */}
                    <h2 className="text-center font-rowdies pt-6 text-3xl text-gray-800">
                        Đăng ký
                    </h2>

                    <DialogContent>
                        <div className="flex flex-col px-2">
                            {/* Grid 2 cột */}
                            <div className="grid grid-cols-2 gap-4">
                                <TextField
                                    label="Họ và tên"
                                    placeholder="Nhập họ và tên"
                                    fullWidth
                                    size="small"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    InputProps={{ sx: { borderRadius: "8px" } }}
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
                                <TextField
                                    label="Số điện thoại"
                                    placeholder="Nhập số điện thoại"
                                    fullWidth
                                    size="small"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    InputProps={{ sx: { borderRadius: "8px" } }}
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

                            <TextField
                                label="Email"
                                placeholder="Nhập email"
                                fullWidth
                                size="small"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                sx={{
                                    mt: 2,
                                    "& .MuiOutlinedInput-root": {
                                        "&.Mui-focused fieldset": {
                                            borderColor: "#c26c85",
                                        },
                                    },
                                    "& .MuiInputLabel-root.Mui-focused": {
                                        color: "#c26c85",
                                    },
                                }}
                                InputProps={{
                                    sx: { borderRadius: "8px" },
                                    endAdornment: !email.includes("@") ? (
                                        <InputAdornment position="end">
                                            @gmail.com
                                        </InputAdornment>
                                    ) : undefined,
                                }}
                            />

                            <div className="grid grid-cols-2 gap-4 mt-4">
                                <TextField
                                    label="Ngày sinh"
                                    type="date"
                                    fullWidth
                                    size="small"
                                    value={birthdate}
                                    onChange={(e) => setBirthdate(e.target.value)}
                                    InputLabelProps={{ shrink: true }}
                                    InputProps={{ sx: { borderRadius: "8px" } }}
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
                                <TextField
                                    select
                                    label="Giới tính"
                                    fullWidth
                                    size="small"
                                    value={gender}
                                    onChange={(e) => setGender(e.target.value)}
                                    InputProps={{ sx: { borderRadius: "8px" } }}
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
                                >
                                    <MenuItem value="Male">Nam</MenuItem>
                                    <MenuItem value="Female">Nữ</MenuItem>
                                    <MenuItem value="Other">Khác</MenuItem>
                                </TextField>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mt-4 mb-1">
                                <TextField
                                    label="Mật khẩu"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Tối thiểu 6 ký tự"
                                    fullWidth
                                    size="small"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    error={!!error}
                                    InputProps={{
                                        sx: { borderRadius: "8px" },
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() =>
                                                        setShowPassword(!showPassword)
                                                    }
                                                    edge="end"
                                                >
                                                    {showPassword ? (
                                                        <VisibilityOff />
                                                    ) : (
                                                        <Visibility />
                                                    )}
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
                                <Box sx={{ display: "flex", flexDirection: "column" }}>
                                    <TextField
                                        label="Nhập lại mật khẩu"
                                        type="password"
                                        placeholder="Nhập lại mật khẩu"
                                        fullWidth
                                        size="small"
                                        value={confirmPassword}
                                        onChange={(e) =>
                                            setConfirmPassword(e.target.value)
                                        }
                                        InputProps={{ sx: { borderRadius: "8px" } }}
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
                                    <Box sx={{ minHeight: "20px" }}>
                                        {error && (
                                            <span className="text-pink text-xs mt-1.5">
                                                {error}
                                            </span>
                                        )}
                                    </Box>
                                </Box>
                            </div>

                            {/* Button Đăng ký */}
                            <Button
                                variant="contained"
                                fullWidth
                                onClick={handleSubmit}
                                sx={{
                                    py: 1,
                                    borderRadius: "8px",
                                    backgroundColor: "#c26c85",
                                    "&:hover": { backgroundColor: "#d17b92" },
                                }}
                            >
                                ĐĂNG KÝ
                            </Button>

                            <span className="text-gray-800 text-sm text-center pt-4">
                                Bạn đã có tài khoản?
                                <span
                                    onClick={() => {
                                        onClose();
                                        onOpenLogin();
                                    }}
                                    className="ml-1 text-dark-pink font-semibold text-sm hover:text-rose-400 cursor-pointer"
                                >
                                    Đăng nhập
                                </span>
                            </span>
                        </div>
                    </DialogContent>
                </div>
            </motion.div>

        </Dialog>
    );
}
