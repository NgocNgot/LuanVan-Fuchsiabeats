// // File admin/stages/StageFormModal.tsx
// "use client";
// import React, { useState, useEffect } from "react";
// import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Grid, CircularProgress } from "@mui/material";
// import { Stage } from "@/types/Stage";

// interface StageFormModalProps {
//     open: boolean;
//     onClose: () => void;
//     onSave: (data: Partial<Stage>) => Promise<void>;
//     stageToEdit: Stage | null;
// }

// export default function StageFormModal({ open, onClose, onSave, stageToEdit }: StageFormModalProps) {
//     const [formData, setFormData] = useState({ name: "", modelUrl: "" });
//     const [isSaving, setIsSaving] = useState(false);

//     useEffect(() => {
//         if (stageToEdit) {
//             setFormData({ name: stageToEdit.name, modelUrl: stageToEdit.modelUrl || "" });
//         } else {
//             setFormData({ name: "", modelUrl: "" });
//         }
//     }, [stageToEdit, open]);

//     const handleSubmit = async () => {
//         setIsSaving(true);
//         await onSave(formData);
//         setIsSaving(false);
//     };

//     return (
//         <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
//             <DialogTitle>{stageToEdit ? "Sửa Sân Khấu" : "Thêm Sân Khấu"}</DialogTitle>
//             <DialogContent sx={{ pt: 2 }}>
//                 <Grid container spacing={2} sx={{ mt: 1 }}>
//                     <Grid size={12}>
//                         <TextField
//                             label="Tên Sân Khấu"
//                             fullWidth
//                             value={formData.name}
//                             onChange={(e) => setFormData({ ...formData, name: e.target.value })}
//                         />
//                     </Grid>
//                     <Grid size={12}>
//                         <TextField
//                             label="URL Mô hình 3D (nếu có)"
//                             fullWidth
//                             value={formData.modelUrl}
//                             onChange={(e) => setFormData({ ...formData, modelUrl: e.target.value })}
//                         />
//                     </Grid>
//                 </Grid>
//             </DialogContent>
//             <DialogActions>
//                 <Button onClick={onClose} color="inherit">Hủy</Button>
//                 <Button onClick={handleSubmit} variant="contained" disabled={isSaving}>
//                     {isSaving ? <CircularProgress size={20} /> : "Lưu"}
//                 </Button>
//             </DialogActions>
//         </Dialog>
//     );
// }

// File admin/stages/StageFormModal.tsx
"use client";
import React, { useState, useEffect } from "react";
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, TextField, Grid, CircularProgress,
    Box, Typography, IconButton
} from "@mui/material";
import { CloudUpload, Delete, AutoAwesome } from "@mui/icons-material";
import { Stage } from "@/types/Stage";
import { generateStageJsonFromImage } from "../../../../utils/geminiStageGenerator";
import { uploadImages } from "@/api/uploads"; // Tận dụng hàm upload có sẵn

interface StageFormModalProps {
    open: boolean;
    onClose: () => void;
    onSave: (data: Partial<Stage>) => Promise<void>;
    stageToEdit: Stage | null;
}

export default function StageFormModal({ open, onClose, onSave, stageToEdit }: StageFormModalProps) {
    const [name, setName] = useState("");
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const [isProcessing, setIsProcessing] = useState(false);
    const [processStep, setProcessStep] = useState(""); // Để hiển thị trạng thái đang làm gì

    useEffect(() => {
        if (stageToEdit) {
            setName(stageToEdit.name);
            // Nếu edit thì không load ảnh lên preview vì ta đang tạo file json mới
            setSelectedImage(null);
            setPreviewUrl(null);
        } else {
            setName("");
            setSelectedImage(null);
            setPreviewUrl(null);
        }
    }, [stageToEdit, open]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setSelectedImage(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleRemoveImage = () => {
        setSelectedImage(null);
        setPreviewUrl(null);
    };

    const handleSubmit = async () => {
        if (!name) return alert("Vui lòng nhập tên sân khấu");
        setIsProcessing(true);

        try {
            let finalModelUrl = stageToEdit?.modelUrl || "";

            // LOGIC THÔNG MINH:
            // Chỉ tạo JSON mới nếu:
            // 1. Đang tạo mới (stageToEdit === null)
            // 2. Hoặc đang Edit nhưng người dùng CÓ upload ảnh mới để thay đổi thiết kế
            if (!stageToEdit || selectedImage) {

                // Bước 1: Gọi Gemini tạo JSON Content
                setProcessStep(selectedImage ? "🤖 Gemini đang phân tích thiết kế..." : "⚙️ Đang tạo cấu hình mặc định...");
                const jsonString = await generateStageJsonFromImage(selectedImage);

                // Bước 2: Tạo File object từ JSON string
                // Tên file: StageName_Timestamp.json (slugify tên stage)
                const fileName = `${name.replace(/\s+/g, '-').toLowerCase()}_${Date.now()}.json`;
                const jsonFile = new File([jsonString], fileName, { type: "application/json" });

                // Bước 3: Upload file JSON lên Cloudflare R2
                setProcessStep("☁️ Đang upload cấu hình lên Cloud...");
                // Tận dụng hàm uploadImages hiện có (nó nhận mảng File)
                const uploadedUrls = await uploadImages([jsonFile]);

                if (uploadedUrls && uploadedUrls.length > 0) {
                    finalModelUrl = uploadedUrls[0];
                } else {
                    throw new Error("Upload JSON thất bại");
                }
            }

            // Bước 4: Lưu vào Database
            setProcessStep("💾 Đang lưu dữ liệu...");
            await onSave({ name, modelUrl: finalModelUrl });

            // Reset & Đóng
            onClose();
        } catch (error) {
            console.error(error);
            alert("Có lỗi xảy ra trong quá trình xử lý: " + error);
        } finally {
            setIsProcessing(false);
            setProcessStep("");
        }
    };

    return (
        <Dialog open={open} onClose={isProcessing ? undefined : onClose} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {stageToEdit ? "Cập nhật Sân Khấu" : "Thiết kế Sân Khấu AI"}
                {!stageToEdit && <AutoAwesome color="warning" />}
            </DialogTitle>
            <DialogContent sx={{ pt: 2 }}>
                <Grid container spacing={3} sx={{ mt: 0.5 }}>
                    {/* Tên Sân Khấu */}
                    <Grid size={12}>
                        <TextField
                            label="Tên Sân Khấu"
                            fullWidth
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            disabled={isProcessing}
                            placeholder="VD: Stage A - Đại nhạc hội..."
                        />
                    </Grid>

                    {/* Upload Ảnh tham khảo */}
                    <Grid size={12}>
                        <Box
                            sx={{
                                border: '2px dashed #ccc',
                                borderRadius: 2,
                                p: 3,
                                textAlign: 'center',
                                bgcolor: '#fafafa',
                                position: 'relative',
                                minHeight: 150,
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'center',
                                alignItems: 'center'
                            }}
                        >
                            {previewUrl ? (
                                <>
                                    <Box
                                        component="img"
                                        src={previewUrl}
                                        alt="Preview"
                                        sx={{ maxWidth: '100%', maxHeight: 200, borderRadius: 1, mb: 1 }}
                                    />
                                    <IconButton
                                        onClick={handleRemoveImage}
                                        disabled={isProcessing}
                                        sx={{ position: 'absolute', top: 5, right: 5, bgcolor: 'rgba(255,255,255,0.8)' }}
                                        color="error"
                                    >
                                        <Delete />
                                    </IconButton>
                                    <Typography variant="caption" color="success.main" sx={{ fontWeight: 'bold' }}>
                                        ✨ Ảnh này sẽ được AI phân tích để tạo mô hình 3D
                                    </Typography>
                                </>
                            ) : (
                                <>
                                    <CloudUpload sx={{ fontSize: 40, color: '#999', mb: 1 }} />
                                    <Typography variant="body2" color="textSecondary" gutterBottom>
                                        Tải lên ảnh thiết kế sân khấu (2D/Concept)
                                    </Typography>
                                    <Typography variant="caption" color="textSecondary" display="block" sx={{ mb: 2 }}>
                                        Nếu không có ảnh, hệ thống sẽ tạo sân khấu mặc định.
                                    </Typography>
                                    <Button
                                        variant="outlined"
                                        component="label"
                                        disabled={isProcessing}
                                    >
                                        Chọn Ảnh
                                        <input
                                            type="file"
                                            hidden
                                            accept="image/*"
                                            onChange={handleImageChange}
                                        />
                                    </Button>
                                </>
                            )}
                        </Box>
                    </Grid>

                    {/* Trạng thái xử lý */}
                    {isProcessing && (
                        <Grid size={12}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, bgcolor: '#e3f2fd', p: 2, borderRadius: 1 }}>
                                <CircularProgress size={24} />
                                <Typography variant="body2" color="primary" fontWeight="medium">
                                    {processStep}
                                </Typography>
                            </Box>
                        </Grid>
                    )}
                </Grid>
            </DialogContent>
            <DialogActions sx={{ p: 2 }}>
                <Button onClick={onClose} color="inherit" disabled={isProcessing}>Hủy</Button>
                <Button
                    onClick={handleSubmit}
                    variant="contained"
                    disabled={isProcessing}
                    startIcon={!stageToEdit && selectedImage ? <AutoAwesome /> : undefined}
                    sx={{
                        bgcolor: !stageToEdit && selectedImage ? 'secondary.main' : 'primary.main',
                        '&:hover': {
                            bgcolor: !stageToEdit && selectedImage ? 'secondary.dark' : 'primary.dark',
                        }
                    }}
                >
                    {isProcessing ? "Đang xử lý..." : (stageToEdit ? "Cập nhật" : (selectedImage ? "Tạo bằng AI" : "Tạo mặc định"))}
                </Button>
            </DialogActions>
        </Dialog>
    );
}