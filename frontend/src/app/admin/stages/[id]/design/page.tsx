// app/admin/stages/[id]/design/page.tsx
"use client";
import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import {
    Box, Grid, Typography, Button, TextField,
    Dialog, DialogTitle, DialogContent, DialogActions,
    CircularProgress, Alert, Snackbar,
    Menu, MenuItem, ListItemIcon, Paper, Tooltip, IconButton
} from "@mui/material";
import { Delete, OpenWith, InfoOutlined, Mouse } from "@mui/icons-material";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Grid as ThreeGrid, Environment } from "@react-three/drei";
import * as THREE from "three";
import Cookies from "js-cookie";

// Import API
import { getStageById } from "@/api/stages";
import { createSeatsBulk, fetchSeatsByStageId, deleteSeat, updateSeat } from "@/api/seats";
import { generateGridSeats } from "../../../../../../utils/seatGenerator";

// --- COMPONENT: Render Ghế ---
const AdminSeatMesh = ({
    seat,
    isSelected,
    isMoving,
    onSelect,
    onDoubleClick,
    onContextMenu
}: {
    seat: any,
    isSelected: boolean,
    isMoving: boolean,
    onSelect: (e: any, seat: any) => void,
    onDoubleClick: (e: any, seat: any) => void,
    onContextMenu?: (e: any, seat: any) => void
}) => {
    // Màu sắc: Moving (Xanh) > Selected (Vàng) > Mặc định (Trắng xám)
    const displayColor = isMoving ? "#2196f3" : (isSelected ? "#ffeb3b" : "#e0e0e0");
    const isOpaque = isSelected || isMoving;
    const opacity = isOpaque ? 1 : 0.9;
    const posY = isSelected ? 0.3 : 0.1;

    return (
        <mesh
            position={[seat.position.x, posY, seat.position.z]}
            onClick={(e) => onSelect(e, seat)}
            onDoubleClick={(e) => onDoubleClick(e, seat)}
            onContextMenu={(e) => onContextMenu && onContextMenu(e, seat)}
        >
            <cylinderGeometry args={[0.5, 0.5, 0.2, 32]} />
            <meshStandardMaterial
                color={displayColor}
                transparent={!isOpaque}
                opacity={opacity}
                emissive={isSelected ? "#444" : "#000"}
            />
        </mesh>
    );
}

// --- COMPONENT: Render Model Sân Khấu ---
const StageModelRenderer = ({ config }: { config: any }) => {
    if (!config || !config.geometry) return null;
    return (
        <group>
            {config.geometry.map((geo: any) => {
                if (geo.id === "floor") return null;
                const position = new THREE.Vector3(...geo.position);
                const rotation = new THREE.Euler(...(geo.rotation || [0, 0, 0]));
                const s = geo.scale || [1, 1, 1];
                const color = geo.material?.color || "#888";
                return (
                    <mesh key={geo.id} position={position} rotation={rotation} castShadow receiveShadow>
                        {geo.type === "box" && <boxGeometry args={[s[0], s[1], s[2]]} />}
                        {geo.type === "plane" && <planeGeometry args={[s[0], s[1]]} />}
                        {geo.type === "cylinder" && (<cylinderGeometry args={[s[0], s[1], s[2], 32]} />)}
                        <meshStandardMaterial color={color} metalness={geo.material?.metalness || 0.1} roughness={geo.material?.roughness || 0.5} emissive={geo.material?.emissive || "#000"} />
                    </mesh>
                );
            })}
            <ambientLight intensity={0.2} />
        </group>
    );
};

export default function StageDesigner() {
    const { id: stageId } = useParams();
    const token = Cookies.get("token");

    // Data State
    const [stage, setStage] = useState<any>(null);
    const [seats, setSeats] = useState<any[]>([]);
    const [sceneConfig, setSceneConfig] = useState<any>(null);

    // UI Interaction State
    const [cursorPos, setCursorPos] = useState<{ x: number; y: number; z: number } | null>(null);
    const [hoverPos, setHoverPos] = useState<{ x: number; y: number; z: number } | null>(null);

    // Selection State
    const [selectedSeat, setSelectedSeat] = useState<any | null>(null);
    const [selectedSeats, setSelectedSeats] = useState<any[]>([]);

    // Action State
    const [isMovingSeat, setIsMovingSeat] = useState(false);
    const [isMovingMulti, setIsMovingMulti] = useState(false);
    const [multiMenuAnchor, setMultiMenuAnchor] = useState<{ left: number, top: number } | null>(null);

    // Modal & Config
    const [noti, setNoti] = useState<{ open: boolean, msg: string, type: 'success' | 'error' | 'info' }>({ open: false, msg: '', type: 'info' });
    const [openGenModal, setOpenGenModal] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    // Config tạo ghế
    const [genConfig, setGenConfig] = useState({ rows: 5, cols: 10, spacingX: 1.5, spacingZ: 1.5, prefix: "A" });

    // --- 1. LOAD DATA ---
    const loadData = async () => {
        try {
            setIsLoading(true);
            if (!stageId) return;

            const stageData = await getStageById(stageId as string);
            const seatsData = await fetchSeatsByStageId(stageId as string);

            setStage(stageData);
            setSeats(seatsData || []);

            if (stageData.modelUrl) {
                try {
                    const res = await fetch(stageData.modelUrl);
                    setSceneConfig(await res.json());
                } catch (e) { console.error("Lỗi model 3D", e); }
            }
        } catch (error) { console.error(error); } finally { setIsLoading(false); }
    };

    useEffect(() => { loadData(); }, [stageId]);

    // Helper
    const getCentroid = (seatList: any[]) => {
        if (seatList.length === 0) return { x: 0, z: 0 };
        let sumX = 0, sumZ = 0;
        seatList.forEach(s => { sumX += s.position.x; sumZ += s.position.z; });
        return { x: sumX / seatList.length, z: sumZ / seatList.length };
    };

    // --- 2. HANDLE INTERACTION (CLICK SÀN) ---
    const handlePlanePointerMove = (e: any) => {
        setHoverPos(e.point);
    };

    const handlePlaneClick = async (e: any) => {
        e.stopPropagation();

        // A. Logic Di chuyển 1 ghế
        if (isMovingSeat && selectedSeat) {
            const newPos = { x: e.point.x, y: 0.75, z: e.point.z };
            try {
                await updateSeat(selectedSeat._id, { position: newPos }, token);
                setSeats(prev => prev.map(s => s._id === selectedSeat._id ? { ...s, position: newPos } : s));
                setNoti({ open: true, msg: "Di chuyển ghế thành công", type: 'success' });
                setIsMovingSeat(false);
                setSelectedSeat(null);
            } catch (err: any) { setNoti({ open: true, msg: err.message, type: 'error' }); }
            return;
        }

        // B. Logic Di chuyển Nhiều ghế
        if (isMovingMulti && selectedSeats.length > 0) {
            const clickPoint = { x: e.point.x, z: e.point.z };
            const centroid = getCentroid(selectedSeats);
            const deltaX = clickPoint.x - centroid.x;
            const deltaZ = clickPoint.z - centroid.z;

            try {
                const updatePromises = selectedSeats.map(seat => {
                    const newPos = { x: seat.position.x + deltaX, y: 0.75, z: seat.position.z + deltaZ };
                    return updateSeat(seat._id, { position: newPos }, token).then(() => ({ id: seat._id, position: newPos }));
                });
                const results = await Promise.all(updatePromises);
                setSeats(prev => prev.map(s => {
                    const updated = results.find(r => r.id === s._id);
                    return updated ? { ...s, position: updated.position } : s;
                }));
                setNoti({ open: true, msg: `Di chuyển ${selectedSeats.length} ghế thành công`, type: 'success' });
            } catch (err: any) { setNoti({ open: true, msg: err.message, type: 'error' }); }

            setIsMovingMulti(false);
            setSelectedSeats([]);
            return;
        }

        // C. Click ra ngoài -> Bỏ chọn
        setSelectedSeat(null);
        setIsMovingSeat(false);
        setSelectedSeats([]);
        setIsMovingMulti(false);
        setMultiMenuAnchor(null);
    };

    // Double Click Sàn -> Mở Modal Tạo Ghế
    const handlePlaneDoubleClick = (e: any) => {
        e.stopPropagation();
        if (isMovingSeat || isMovingMulti) return;
        const point = e.point;
        setCursorPos(new THREE.Vector3(point.x, 0.75, point.z));
        setOpenGenModal(true);
    };

    // --- 3. HANDLE INTERACTION (CLICK GHẾ) ---
    const handleSeatClick = (e: any, seat: any) => {
        e.stopPropagation();
        if (isMovingSeat || isMovingMulti) return;

        // Multi-Select (Shift + Click)
        if (e.shiftKey) {
            let currentSelection = [...selectedSeats];
            if (selectedSeat && currentSelection.length === 0) {
                currentSelection.push(selectedSeat);
                setSelectedSeat(null);
            }

            const exists = currentSelection.find(s => s._id === seat._id);
            if (exists) {
                currentSelection = currentSelection.filter(s => s._id !== seat._id);
            } else {
                currentSelection.push(seat);
            }
            setSelectedSeats(currentSelection);
            return;
        }

        // Single Select (Click thường)
        setSelectedSeat(seat);
        setSelectedSeats([]);
    };

    const handleSeatRightClick = (e: any, seat: any) => {
        e.stopPropagation();
        const isSingle = selectedSeat && selectedSeat._id === seat._id;
        const isMulti = selectedSeats.some(s => s._id === seat._id);

        if (isSingle || isMulti) {
            setMultiMenuAnchor({ left: e.nativeEvent.clientX, top: e.nativeEvent.clientY });
        }
    };

    const handleSeatDoubleClick = (e: any, seat: any) => {
        e.stopPropagation();
        setSelectedSeat(seat);
        setSelectedSeats([]);
        setIsMovingSeat(true);
        setNoti({ open: true, msg: "Click vị trí mới để đặt ghế", type: 'info' });
    };

    // --- 4. ACTIONS ---
    const handleDeleteSingleSeat = async () => {
        if (!selectedSeat) return;
        if (!confirm(`Xóa ghế ${selectedSeat.seatNumber}?`)) return;
        try {
            await deleteSeat(selectedSeat._id, token);
            setSeats(prev => prev.filter(s => s._id !== selectedSeat._id));
            setSelectedSeat(null);
            setNoti({ open: true, msg: "Xóa ghế thành công", type: 'success' });
        } catch (err: any) { setNoti({ open: true, msg: err.message, type: 'error' }); }
    };

    const handleBulkDelete = async () => {
        setMultiMenuAnchor(null);
        if (selectedSeats.length === 0) return;
        if (!confirm(`Xóa ${selectedSeats.length} ghế đang chọn?`)) return;
        try {
            const deletePromises = selectedSeats.map(s => deleteSeat(s._id, token));
            await Promise.all(deletePromises);
            const deletedIds = selectedSeats.map(s => s._id);
            setSeats(prev => prev.filter(s => !deletedIds.includes(s._id)));
            setSelectedSeats([]);
            setNoti({ open: true, msg: "Xóa các ghế thành công", type: 'success' });
        } catch (err: any) { setNoti({ open: true, msg: err.message, type: 'error' }); }
    };

    const handleBulkMoveStart = () => {
        setMultiMenuAnchor(null);
        if (selectedSeats.length === 0) return;
        setIsMovingMulti(true);
        setNoti({ open: true, msg: "Click vị trí mới để đặt nhóm ghế", type: 'info' });
    };

    const handleGenerateSeats = async () => {
        if (!cursorPos) return;
        const rawSeats = generateGridSeats({
            stageId: stageId as string,
            startPosition: cursorPos,
            rows: genConfig.rows,
            cols: genConfig.cols,
            spacingX: genConfig.spacingX,
            spacingZ: genConfig.spacingZ,
            prefix: genConfig.prefix
        });

        const seatsPayload = rawSeats.map(s => ({ position: s.position }));

        try {
            await createSeatsBulk({
                stageId,
                seats: seatsPayload,
                prefix: genConfig.prefix
            }, token);

            setNoti({ open: true, msg: "Tạo ghế thành công", type: 'success' });
            setOpenGenModal(false);
            loadData();
        } catch (err: any) { setNoti({ open: true, msg: err.message, type: 'error' }); }
    };

    // --- 5. KEYBOARD SHORTCUT ---
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const target = e.target as HTMLElement;
            if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;
            if (e.key === 'Delete') {
                if (selectedSeats.length > 0) handleBulkDelete();
                else if (selectedSeat) handleDeleteSingleSeat();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedSeats, selectedSeat]);

    if (isLoading) return <Box sx={{ p: 5, textAlign: 'center' }}><CircularProgress /></Box>;

    return (
        <Box sx={{ width: '100%', height: 'calc(100vh - 64px)', position: 'relative', overflow: 'hidden', bgcolor: "#111" }}>
            <Canvas shadows camera={{ position: [0, 60, 60], fov: 45 }} style={{ width: '100%', height: '100%' }}>
                <Environment preset="city" />
                <OrbitControls makeDefault maxPolarAngle={Math.PI / 2} />
                {sceneConfig && <StageModelRenderer config={sceneConfig} />}
                <ThreeGrid position={[0, -0.05, 0]} args={[200, 200]} cellColor="#444" sectionColor="#888" />

                {/* SÀN TƯƠNG TÁC */}
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}
                    onPointerMove={handlePlanePointerMove}
                    onClick={handlePlaneClick}
                    onDoubleClick={handlePlaneDoubleClick}
                >
                    <planeGeometry args={[200, 200]} />
                    <meshBasicMaterial visible={false} />
                </mesh>

                {/* DANH SÁCH GHẾ */}
                {seats.map((seat) => {
                    const isSingle = selectedSeat && selectedSeat._id === seat._id;
                    const isMulti = selectedSeats.some(s => s._id === seat._id);
                    const isMoving = (isMovingSeat && isSingle) || (isMovingMulti && isMulti);

                    return (
                        <AdminSeatMesh
                            key={seat._id}
                            seat={seat}
                            isSelected={isSingle || isMulti}
                            isMoving={isMoving}
                            onSelect={handleSeatClick}
                            onDoubleClick={handleSeatDoubleClick}
                            onContextMenu={handleSeatRightClick}
                        />
                    );
                })}

                {hoverPos && (
                    <mesh position={[hoverPos.x, 0.5, hoverPos.z]}>
                        {(isMovingSeat || isMovingMulti) ? <cylinderGeometry args={[0.5, 0.5, 0.2, 32]} /> : <sphereGeometry args={[0.5]} />}
                        <meshStandardMaterial color={(isMovingSeat || isMovingMulti) ? "#2196f3" : "#ffffff"} transparent opacity={0.5} />
                    </mesh>
                )}
                {cursorPos && <mesh position={[cursorPos.x, 1, cursorPos.z]}><sphereGeometry args={[0.5]} /><meshStandardMaterial color="#ffeb3b" /></mesh>}
            </Canvas>

            {/* --- 2. FLOATING CONTROL PANEL (Góc trên trái) --- */}
            <Paper
                elevation={3}
                sx={{
                    position: 'absolute',
                    top: 10,
                    left: 10,
                    padding: 2,
                    zIndex: 10,
                    minWidth: 250,
                    bgcolor: 'rgba(232, 232, 232, 0.5)',
                    borderRadius: 2,
                    backdropFilter: 'blur(5px)'
                }}
            >
                <Typography variant="h6" color="textPrimary" sx={{ fontSize: '1rem', fontWeight: 'bold', mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <InfoOutlined fontSize="small" color="primary" />
                    Stage Designer
                </Typography>

                {/* Trạng thái hướng dẫn cơ bản */}
                {(!selectedSeat && selectedSeats.length === 0) && (
                    <Typography variant="body2" color="textPrimary" sx={{ fontSize: '0.85rem' }}>
                        • Double-Click sàn để <b>Tạo ghế</b><br />
                        • Shift + Click để <b>Chọn nhiều ghế</b><br />
                        • D-Click ghế để <b>Di chuyển</b>
                    </Typography>
                )}

                {/* Khi chọn 1 ghế */}
                {selectedSeat && (
                    <Box sx={{ animation: 'fadeIn 0.3s' }}>
                        <Typography variant="subtitle2" color="textPrimary">
                            Đang chọn: {selectedSeat.seatNumber}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                            {isMovingSeat ?
                                <Button variant="outlined" color="warning" size="small" fullWidth onClick={() => setIsMovingSeat(false)}>Hủy</Button> :
                                <Button variant="contained" color="error" size="small" fullWidth onClick={handleDeleteSingleSeat} startIcon={<Delete />}>Xóa</Button>
                            }
                        </Box>
                    </Box>
                )}

                {/* Khi chọn nhiều ghế */}
                {selectedSeats.length > 0 && (
                    <Box sx={{ animation: 'fadeIn 0.3s' }}>
                        <Typography variant="subtitle2" color="secondary" fontWeight="bold">
                            Đã chọn: {selectedSeats.length} ghế
                        </Typography>
                        {isMovingMulti ? (
                            <Alert severity="info" sx={{ mt: 1, py: 0, fontSize: '0.8rem' }}>Click sàn để đặt vị trí</Alert>
                        ) : (
                            <Typography variant="caption" display="block" color="text.secondary" sx={{ mb: 1 }}>
                                Phím Delete để xóa, Chuột phải mở menu
                            </Typography>
                        )}
                    </Box>
                )}
            </Paper>

            {/* --- 3. CÁC THÀNH PHẦN PHỤ KHÁC --- */}
            <Snackbar open={noti.open} autoHideDuration={3000} onClose={() => setNoti({ ...noti, open: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
                <Alert severity={noti.type} variant="filled">{noti.msg}</Alert>
            </Snackbar>

            {/* Context Menu (Chuột phải) */}
            <Menu
                open={Boolean(multiMenuAnchor)}
                onClose={() => setMultiMenuAnchor(null)}
                anchorReference="anchorPosition"
                anchorPosition={multiMenuAnchor ? { top: multiMenuAnchor.top, left: multiMenuAnchor.left } : undefined}
            >
                <MenuItem onClick={handleBulkMoveStart}><ListItemIcon><OpenWith fontSize="small" /></ListItemIcon>Di chuyển</MenuItem>
                <MenuItem onClick={handleBulkDelete}><ListItemIcon><Delete fontSize="small" color="error" /></ListItemIcon><Typography color="error">Xóa</Typography></MenuItem>
            </Menu>

            {/* Modal Tạo Ghế */}
            <Dialog open={openGenModal} onClose={() => setOpenGenModal(false)}>
                <DialogTitle>Tạo ghế mới</DialogTitle>
                <DialogContent>
                    <Typography variant="caption" gutterBottom>Vị trí: [{cursorPos?.x.toFixed(1)}, {cursorPos?.z.toFixed(1)}]</Typography>
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                        <Grid sx={{ sm: 12, md: 6, lg: 6 }}>
                            <TextField label="Mã ghế (Prefix)" fullWidth value={genConfig.prefix} onChange={(e) => setGenConfig({ ...genConfig, prefix: e.target.value })} helperText="VD: A, B -> A-001, B-005" size="small" />
                        </Grid>
                        <Grid sx={{ sm: 12, md: 6, lg: 6 }}><TextField label="Số hàng" type="number" fullWidth value={genConfig.rows} onChange={(e) => setGenConfig({ ...genConfig, rows: Number(e.target.value) })} size="small" /></Grid>
                        <Grid sx={{ sm: 12, md: 6, lg: 6 }}><TextField label="Ghế/Hàng" type="number" fullWidth value={genConfig.cols} onChange={(e) => setGenConfig({ ...genConfig, cols: Number(e.target.value) })} size="small" /></Grid>
                        <Grid sx={{ sm: 12, md: 6, lg: 6 }}><TextField label="KC Ngang" type="number" fullWidth value={genConfig.spacingX} onChange={(e) => setGenConfig({ ...genConfig, spacingX: Number(e.target.value) })} size="small" /></Grid>
                        <Grid sx={{ sm: 12, md: 6, lg: 6 }}><TextField label="KC Dọc" type="number" fullWidth value={genConfig.spacingZ} onChange={(e) => setGenConfig({ ...genConfig, spacingZ: Number(e.target.value) })} size="small" /></Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenGenModal(false)}>Hủy</Button>
                    <Button onClick={handleGenerateSeats} variant="contained">Tạo</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}


// // app/admin/stages/[id]/design/page.tsx
// "use client";
// import React, { useState, useEffect, useRef } from "react";
// import { useParams } from "next/navigation";
// import {
//     Box, Grid, Typography, Button, List, ListItem,
//     ListItemText, IconButton, TextField,
//     Dialog, DialogTitle, DialogContent, DialogActions, ListItemButton,
//     CircularProgress, Alert, Snackbar,
//     Paper, Menu, MenuItem, ListItemIcon
// } from "@mui/material";
// import { Delete, Add, OpenWith, CheckCircle, Layers } from "@mui/icons-material";
// import { Canvas } from "@react-three/fiber";
// import { OrbitControls, Grid as ThreeGrid, Environment } from "@react-three/drei";
// import * as THREE from "three";
// import Cookies from "js-cookie";

// // Import API
// import { getStageById } from "@/api/stages";
// import { createZone, deleteZone, fetchZonesByStageId } from "@/api/zones";
// import { createSeatsBulk, fetchSeatsByZoneId, deleteSeat, updateSeat } from "@/api/seats";
// import { generateGridSeats } from "../../../../../../utils/seatGenerator";

// // --- COMPONENT: Render Ghế trong Admin ---
// const AdminSeatMesh = ({
//     seat,
//     color,
//     isSelected,
//     isMoving,
//     isZoneActive,
//     onSelect,
//     onDoubleClick,
//     onContextMenu
// }: {
//     seat: any,
//     color: string,
//     isSelected: boolean,
//     isMoving: boolean,
//     isZoneActive: boolean,
//     onSelect: (e: any, seat: any) => void,
//     onDoubleClick: (e: any, seat: any) => void,
//     onContextMenu?: (e: any, seat: any) => void
// }) => {
//     const displayColor = isMoving ? "#0288d1" : (isSelected ? "#ffeb3b" : color);
//     const isOpaque = isSelected || isMoving || isZoneActive;
//     const opacity = isSelected || isMoving ? 1 : 0.6;
//     const posY = isSelected ? 0.3 : 0.1;
//     return (
//         <mesh
//             position={[seat.position.x, posY, seat.position.z]}
//             onClick={(e) => onSelect(e, seat)}
//             onDoubleClick={(e) => onDoubleClick(e, seat)}
//             onContextMenu={(e) => onContextMenu(e, seat)}
//         >
//             <cylinderGeometry args={[0.5, 0.5, 0.2, 32]} />
//             <meshStandardMaterial
//                 color={displayColor}
//                 transparent={!isOpaque}
//                 opacity={opacity}
//                 emissive={isSelected ? "#444" : "#000"}
//             />
//         </mesh>
//     );
// }

// // --- COMPONENT: Render Model Sân Khấu từ JSON ---
// const StageModelRenderer = ({ config }: { config: any }) => {
//     if (!config || !config.geometry) return null;

//     return (
//         <group>
//             {/* Render Hình học */}
//             {config.geometry.map((geo: any) => {
//                 if (geo.id === "floor") return null;
//                 const position = new THREE.Vector3(...geo.position);
//                 const rotation = new THREE.Euler(...(geo.rotation || [0, 0, 0]));

//                 const s = geo.scale || [1, 1, 1];
//                 const color = geo.material?.color || "#888";

//                 return (
//                     <mesh
//                         key={geo.id}
//                         position={position}
//                         rotation={rotation}
//                         castShadow
//                         receiveShadow
//                     >
//                         {geo.type === "box" && <boxGeometry args={[s[0], s[1], s[2]]} />}
//                         {geo.type === "plane" && <planeGeometry args={[s[0], s[1]]} />}
//                         {geo.type === "cylinder" && (
//                             <cylinderGeometry args={[s[0], s[1], s[2], 32]} />
//                         )}

//                         <meshStandardMaterial
//                             color={color}
//                             metalness={geo.material?.metalness || 0.1}
//                             roughness={geo.material?.roughness || 0.5}
//                             emissive={geo.material?.emissive || "#000"}
//                         />
//                     </mesh>
//                 );
//             })}

//             {/* Render Đèn */}
//             <ambientLight intensity={0.2} />
//             {config.lights && config.lights.map((light: any, idx: number) => {
//                 const pos = light.position ? new THREE.Vector3(...light.position) : new THREE.Vector3(0, 10, 0);

//                 if (light.type === 'directional')
//                     return <directionalLight key={idx} position={pos} intensity={light.intensity} castShadow={light.castShadow} />;
//                 if (light.type === 'spot')
//                     return <spotLight key={idx} position={pos} intensity={light.intensity} angle={light.angle} penumbra={light.penumbra} castShadow={light.castShadow} />;
//                 if (light.type === 'point')
//                     return <pointLight key={idx} position={pos} intensity={light.intensity} color={light.color} />;

//                 return null;
//             })}
//         </group>
//     );
// };

// export default function StageDesigner() {
//     const { id: stageId } = useParams();
//     const token = Cookies.get("token");

//     // Data State
//     const [stage, setStage] = useState<any>(null);
//     const [zones, setZones] = useState<any[]>([]);
//     const [seats, setSeats] = useState<any[]>([]);
//     const [sceneConfig, setSceneConfig] = useState<any>(null);
//     const [selectedZone, setSelectedZone] = useState<string | null>(null);
//     const [cursorPos, setCursorPos] = useState<{ x: number; y: number; z: number } | null>(null);
//     const [hoverPos, setHoverPos] = useState<{ x: number; y: number; z: number } | null>(null);
//     // Single Seat State
//     const [selectedSeat, setSelectedSeat] = useState<any | null>(null);
//     const [isMovingSeat, setIsMovingSeat] = useState(false);
//     // Multi Seat State
//     const [selectedSeats, setSelectedSeats] = useState<any[]>([]);
//     const [multiMenuAnchor, setMultiMenuAnchor] = useState<{ left: number, top: number } | null>(null);
//     const [isMovingMulti, setIsMovingMulti] = useState(false);

//     const [noti, setNoti] = useState<{ open: boolean, msg: string, type: 'success' | 'error' | 'info' }>({ open: false, msg: '', type: 'info' });
//     const [openGenModal, setOpenGenModal] = useState(false);
//     const [isLoading, setIsLoading] = useState(true);

//     const [genConfig, setGenConfig] = useState({ rows: 5, cols: 10, spacingX: 1.5, spacingZ: 1.5 });
//     const [newZoneName, setNewZoneName] = useState("");

//     // 1. Load Data Tổng thể
//     const loadData = async () => {
//         try {
//             setIsLoading(true);
//             if (!stageId) return;

//             const stageData = await getStageById(stageId as string);
//             const zonesData = await fetchZonesByStageId(stageId as string);

//             let seatsData: any[] = [];
//             if (zonesData && zonesData.length > 0) {
//                 const seatsPromises = zonesData.map((zone: any) => fetchSeatsByZoneId(zone._id));
//                 const results = await Promise.all(seatsPromises);
//                 seatsData = results.flat();
//             }

//             // Set state
//             setStage(stageData);
//             setZones(zonesData || []);
//             setSeats(seatsData || []);

//             if (stageData.modelUrl) {
//                 try {
//                     const resModel = await fetch(stageData.modelUrl);
//                     const jsonModel = await resModel.json();
//                     setSceneConfig(jsonModel);
//                 } catch (e) {
//                     console.error("Lỗi tải model 3D:", e);
//                 }
//             }
//         } catch (error) {
//             console.error(error);
//         } finally {
//             setIsLoading(false);
//         }
//     };

//     useEffect(() => {
//         loadData();
//     }, [stageId]);
//     // Tính Tâm của một danh sách ghế
//     const getCentroid = (seatList: any[]) => {
//         if (seatList.length === 0) return { x: 0, z: 0 };
//         let sumX = 0;
//         let sumZ = 0;
//         seatList.forEach(s => {
//             sumX += s.position.x;
//             sumZ += s.position.z;
//         });
//         return { x: sumX / seatList.length, z: sumZ / seatList.length };
//     };

//     const handlePlanePointerMove = (e: any) => {
//         if ((selectedZone && !isMovingSeat) || isMovingSeat) {
//             setHoverPos(e.point);
//         } else {
//             setHoverPos(null);
//         }
//     };
//     const handlePlaneClick = async (e: any) => {
//         e.stopPropagation();

//         if (isMovingSeat && selectedSeat) {
//             const newPos = { x: e.point.x, y: 0.75, z: e.point.z };

//             try {
//                 await updateSeat(selectedSeat._id, { position: newPos }, token);
//                 setSeats(prev => prev.map(s =>
//                     s._id === selectedSeat._id ? { ...s, position: newPos } : s
//                 ));

//                 setNoti({ open: true, msg: "Cập nhật vị trí ghế thành công!", type: 'success' });
//                 setIsMovingSeat(false);
//                 setSelectedSeat(null);
//             } catch (err: any) {
//                 setNoti({ open: true, msg: "Xảy ra lỗi khi cập nhật vị trí: " + err.message, type: 'error' });
//             }
//             return;
//         }
//         if (isMovingMulti && selectedSeats.length > 0) {
//             const clickPoint = { x: e.point.x, z: e.point.z };
//             const centroid = getCentroid(selectedSeats);

//             // Tính vector dịch chuyển từ tâm cũ đến điểm click mới
//             const deltaX = clickPoint.x - centroid.x;
//             const deltaZ = clickPoint.z - centroid.z;

//             try {
//                 // Tạo danh sách promise để update song song
//                 const updatePromises = selectedSeats.map(seat => {
//                     const newPos = {
//                         x: seat.position.x + deltaX,
//                         y: 0.75,
//                         z: seat.position.z + deltaZ
//                     };
//                     // Cập nhật state ngay lập tức cho mượt
//                     return updateSeat(seat._id, { position: newPos }, token).then(() => ({
//                         id: seat._id,
//                         position: newPos
//                     }));
//                 });

//                 const results = await Promise.all(updatePromises);

//                 // Cập nhật lại state seats tổng
//                 setSeats(prev => prev.map(s => {
//                     const updated = results.find(r => r.id === s._id);
//                     return updated ? { ...s, position: updated.position } : s;
//                 }));

//                 setNoti({ open: true, msg: `Cập nhật vị trí ${selectedSeats.length} ghế thành công!`, type: 'success' });
//             } catch (err: any) {
//                 setNoti({ open: true, msg: "Xảy ra lỗi khi cập nhật vị trí nhóm ghế: " + err.message, type: 'error' });
//             }

//             setIsMovingMulti(false);
//             setSelectedSeats([]); // Clear selection sau khi move xong
//             return;
//         }

//         setSelectedSeat(null);
//         setIsMovingSeat(false);
//         setSelectedSeats([]);
//         setIsMovingMulti(false);
//         setMultiMenuAnchor(null);
//     };

//     // 2. Handle Click Sàn (Double Click)
//     const handlePlaneDoubleClick = (e: any) => {
//         e.stopPropagation();
//         if (isMovingSeat) return;
//         if (!selectedZone) {
//             setNoti({ open: true, msg: "Vui lòng chọn Zone trước!", type: 'info' });
//             return;
//         }
//         const point = e.point;
//         setCursorPos(new THREE.Vector3(point.x, 0.75, point.z));
//         setOpenGenModal(true);
//     };

//     const handleSeatClick = (e: any, seat: any) => {
//         e.stopPropagation();
//         if (isMovingSeat || isMovingMulti) return;

//         if (e.shiftKey) {
//             // Nếu đang chọn đơn, chuyển nó vào mảng multi luôn
//             let currentSelection = [...selectedSeats];
//             if (selectedSeat && currentSelection.length === 0) {
//                 currentSelection.push(selectedSeat);
//                 setSelectedSeat(null);
//             }

//             const exists = currentSelection.find(s => s._id === seat._id);
//             if (exists) {
//                 currentSelection = currentSelection.filter(s => s._id !== seat._id);
//             } else {
//                 currentSelection.push(seat);
//             }

//             setSelectedSeats(currentSelection);
//             // Tự động chọn Zone của ghế vừa click để tiện thao tác
//             const zoneId = typeof seat.zone === 'object' ? seat.zone._id : seat.zone;
//             setSelectedZone(zoneId);
//             return;
//         }

//         // 2. Logic Mở Menu Multi (Không giữ SHIFT + Click vào ghế ĐÃ ĐƯỢC CHỌN trong nhóm Multi)
//         // Hoặc đơn giản là click chuột trái khi đã có danh sách chọn
//         if (selectedSeats.length > 0) {
//             const isSeatInList = selectedSeats.find(s => s._id === seat._id);
//             if (isSeatInList) {
//                 // Mở modal option
//                 setMultiMenuAnchor({
//                     left: e.nativeEvent.clientX,
//                     top: e.nativeEvent.clientY
//                 });
//                 return;
//             } else {
//                 // Nếu click vào ghế khác không nằm trong list mà không giữ shift -> Reset về chọn đơn
//                 setSelectedSeats([]);
//                 setSelectedSeat(seat);
//                 const zoneId = typeof seat.zone === 'object' ? seat.zone._id : seat.zone;
//                 setSelectedZone(zoneId);
//                 return;
//             }
//         }
//         // Select ghế đơn
//         setSelectedSeat(seat);
//         setSelectedSeats([]);
//         const zoneId = typeof seat.zone === 'object' ? seat.zone._id : seat.zone;
//         setSelectedZone(zoneId);
//     };
//     const handleSeatRightClick = (e: any, seat: any) => {
//         e.stopPropagation();
//         const isSingleSelected = selectedSeat && selectedSeat._id === seat._id;
//         const isMultiSelected = selectedSeats.some(s => s._id === seat._id);

//         if (isSingleSelected || isMultiSelected) {
//             setMultiMenuAnchor({
//                 left: e.nativeEvent.clientX,
//                 top: e.nativeEvent.clientY
//             });
//         }
//     };

//     // 5. Double Click vào Ghế (Bắt đầu di chuyển)
//     const handleSeatDoubleClick = (e: any, seat: any) => {
//         e.stopPropagation();
//         setSelectedSeat(seat);
//         setSelectedSeats([]);
//         setIsMovingSeat(true);
//         setNoti({ open: true, msg: "Di chuyển: Click vào vị trí mới trên sàn", type: 'info' });
//     };

//     // 6. Xóa Ghế Lẻ
//     const handleDeleteSingleSeat = async () => {
//         if (!selectedSeat) return;
//         if (!confirm(`Xóa ghế ${selectedSeat.seatNumber}?`)) return;

//         try {
//             await deleteSeat(selectedSeat._id, token);
//             setSeats(prev => prev.filter(s => s._id !== selectedSeat._id));
//             setSelectedSeat(null);
//             setNoti({ open: true, msg: "Xóa ghế ra khỏi sân khấu thành công", type: 'success' });
//         } catch (err: any) {
//             setNoti({ open: true, msg: "Xảy ra lỗi khi xóa ghế: " + err.message, type: 'error' });
//         }
//     };
//     const handleBulkDelete = async () => {
//         setMultiMenuAnchor(null); // Đóng menu
//         if (selectedSeats.length === 0) return;
//         if (!confirm(`Bạn có chắc muốn xóa ${selectedSeats.length} ghế đang chọn?`)) return;

//         try {
//             const deletePromises = selectedSeats.map(s => deleteSeat(s._id, token));
//             await Promise.all(deletePromises);

//             // Cập nhật UI
//             const deletedIds = selectedSeats.map(s => s._id);
//             setSeats(prev => prev.filter(s => !deletedIds.includes(s._id)));

//             setSelectedSeats([]);
//             setNoti({ open: true, msg: `Đã xóa thành công ${selectedSeats.length} ghế`, type: 'success' });
//         } catch (err: any) {
//             setNoti({ open: true, msg: "Lỗi xóa nhiều: " + err.message, type: 'error' });
//         }
//     };
//     const handleBulkMoveStart = () => {
//         setMultiMenuAnchor(null);
//         if (selectedSeats.length === 0) return;
//         setIsMovingMulti(true);
//         setNoti({ open: true, msg: "Chế độ di chuyển nhóm: Click vào vị trí mới trên sàn để đặt nhóm ghế", type: 'info' });
//     };
//     useEffect(() => {
//         const handleKeyDown = (e: KeyboardEvent) => {
//             const target = e.target as HTMLElement;
//             if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;

//             if (e.key === 'Delete') {
//                 if (selectedSeats.length > 0) {
//                     handleBulkDelete();
//                 }
//                 else if (selectedSeat) {
//                     handleDeleteSingleSeat();
//                 }
//             }
//         };

//         window.addEventListener('keydown', handleKeyDown);
//         return () => {
//             window.removeEventListener('keydown', handleKeyDown);
//         };
//     }, [selectedSeats, selectedSeat]);
//     // 3. Tạo Zone Mới
//     const handleAddZone = async () => {
//         if (!newZoneName) return;
//         const color = "#" + Math.floor(Math.random() * 16777215).toString(16);
//         await createZone({ name: newZoneName, stage: stageId as string, color }, token);
//         setNewZoneName("");
//         const updatedZones = await fetchZonesByStageId(stageId as string);
//         setZones(updatedZones);
//     };

//     // 4. Xóa Zone
//     const handleDeleteZone = async (zoneId: string) => {
//         if (confirm("Xóa Zone sẽ xóa hết ghế trong đó?")) {
//             await deleteZone(zoneId, token);
//             const updatedZones = await fetchZonesByStageId(stageId as string);
//             setZones(updatedZones);
//             setSeats(prev => prev.filter(s => s.zone._id !== zoneId && s.zone !== zoneId));
//             if (selectedZone === zoneId) setSelectedZone(null);
//         }
//     };

//     // 5. Tạo Ghế Hàng Loạt
//     const handleGenerateSeats = async () => {
//         if (!cursorPos || !selectedZone) return;
//         const currentZone = zones.find((z) => z._id === selectedZone);

//         const rawSeats = generateGridSeats({
//             zoneName: currentZone.name,
//             zoneId: selectedZone,
//             stageId: stageId as string,
//             startPosition: cursorPos,
//             rows: genConfig.rows,
//             cols: genConfig.cols,
//             spacingX: genConfig.spacingX,
//             spacingZ: genConfig.spacingZ,
//         });
//         const seatsPayload = rawSeats.map(s => ({
//             position: s.position,
//         }));

//         try {
//             await createSeatsBulk({
//                 stageId,
//                 zoneId: selectedZone,
//                 seats: seatsPayload,
//             }, token);

//             setNoti({ open: true, msg: "Tạo danh sách ghế thành công", type: 'success' });
//             setOpenGenModal(false);
//             loadData();
//         } catch (err: any) {
//             setNoti({ open: true, msg: "Xảy ra lỗi khi tạo ghế: " + err.message, type: 'error' });
//         }
//     };

//     if (isLoading) return <Box sx={{ p: 5, textAlign: 'center' }}><CircularProgress /> <Typography>Đang tải mô hình...</Typography></Box>;

//     return (
//         <Grid container style={{ height: "calc(100vh - 64px)" }}>
//             {/* PANEL TRÁI: Zones */}
//             <Grid size={{ xs: 6, sm: 3 }} sx={{ borderRight: 1, borderColor: "divider", p: 2, overflowY: "auto", bgcolor: "#f9f9f9" }}>
//                 <Typography variant="h6" gutterBottom fontWeight="bold">
//                     DESIGNER
//                 </Typography>
//                 <Box sx={{ display: "flex", gap: 1, mb: 3 }}>
//                     <TextField
//                         size="small"
//                         label="Tên Zone mới"
//                         value={newZoneName}
//                         onChange={(e) => setNewZoneName(e.target.value)}
//                         fullWidth
//                     />
//                     <Button variant="contained" size="small" onClick={handleAddZone} sx={{ minWidth: "40px" }}>
//                         <Add />
//                     </Button>
//                 </Box>
//                 <Typography variant="subtitle2" color="textSecondary" sx={{ mb: 1 }}>Danh sách khu vực:</Typography>

//                 <List dense disablePadding>
//                     {zones.map((zone) => (
//                         <ListItem key={zone._id} disablePadding
//                             secondaryAction={<IconButton edge="end" size="small" onClick={() => handleDeleteZone(zone._id)}><Delete fontSize="small" color="error" /></IconButton>}
//                             sx={{ mb: 1, borderLeft: `6px solid ${zone.color}`, bgcolor: "white", boxShadow: 1 }}>
//                             <ListItemButton selected={selectedZone === zone._id} onClick={() => { setSelectedZone(zone._id); setIsMovingSeat(false); }}>
//                                 <ListItemText primary={zone.name} secondary={`${zone.price?.toLocaleString()}đ`}
//                                     primaryTypographyProps={{ fontWeight: selectedZone === zone._id ? 'bold' : 'normal' }} />
//                             </ListItemButton>
//                         </ListItem>
//                     ))}
//                 </List>

//                 {selectedSeats.length > 0 ? (
//                     <Box sx={{ p: 2, bgcolor: "white", borderRadius: 2, boxShadow: 2, border: '1px solid #ddd', mt: 2 }}>
//                         <Typography variant="subtitle2" fontWeight="bold" color="primary">
//                             Đã chọn: {selectedSeats.length} ghế
//                         </Typography>
//                         <Typography variant="caption" color="textSecondary">
//                             Giữ SHIFT để chọn thêm. Click chuột trái để mở Menu.
//                         </Typography>
//                         {isMovingMulti && (
//                             <Alert severity="info" sx={{ mt: 1, py: 0 }}>Đang di chuyển nhóm...</Alert>
//                         )}
//                     </Box>
//                 ) : selectedSeat ? (
//                     <Box sx={{ p: 2, bgcolor: "white", borderRadius: 2, boxShadow: 2, border: '1px solid #ddd' }}>
//                         <Typography variant="subtitle2" fontWeight="bold">Ghế: {selectedSeat.seatNumber}</Typography>
//                         <Typography variant="caption" display="block" gutterBottom color="textSecondary">
//                             Zone: {zones.find(z => z._id === (typeof selectedSeat.zone === 'object' ? selectedSeat.zone._id : selectedSeat.zone))?.name}
//                         </Typography>

//                         {isMovingSeat ? (
//                             <Alert severity="info" sx={{ my: 1, py: 0 }}>Đang di chuyển...</Alert>
//                         ) : (
//                             <Typography variant="caption" display="block" sx={{ fontStyle: 'italic', mb: 1, color: 'orange' }}>
//                                 D-Click ghế để di chuyển
//                             </Typography>
//                         )}

//                         <Box sx={{ display: 'flex', gap: 1 }}>
//                             {isMovingSeat ? (
//                                 <Button variant="outlined" color="warning" size="small" fullWidth onClick={() => setIsMovingSeat(false)}>Hủy</Button>
//                             ) : (
//                                 <Button variant="contained" color="error" size="small" startIcon={<Delete />} fullWidth onClick={handleDeleteSingleSeat}>Xóa</Button>
//                             )}
//                         </Box>
//                     </Box>
//                 ) : selectedZone ? (
//                     <Box>
//                         {hoverPos ? (
//                             <Box sx={{ mt: 3, animation: 'fadeIn 0.2s' }}>
//                                 <Typography variant="body2" display="block" color="success">
//                                     D-Click để tạo ghế!
//                                 </Typography>
//                             </Box>
//                         ) : (
//                             <Typography variant="body2" display="block" color="warning" sx={{ mt: 2 }}>
//                                 Di chuyển chuột vào sàn trống để chọn vị trí bắt đầu tạo ghế.
//                             </Typography>
//                         )}
//                     </Box>
//                 ) : (
//                     <Box sx={{ mt: 3, animation: 'fadeIn 0.2s' }}>
//                         <Typography variant="body2" color="warning.main">
//                             Vui lòng chọn một Zone bên trên để bắt đầu thiết kế.
//                         </Typography>
//                     </Box>
//                 )}
//             </Grid>

//             {/* PANEL PHẢI: 3D View */}
//             <Grid size={{ xs: 12, sm: 9 }} sx={{ bgcolor: "#111", position: "relative" }}>
//                 <Canvas shadows camera={{ position: [0, 60, 60], fov: 45 }}>
//                     <Environment preset="city" />
//                     <OrbitControls makeDefault maxPolarAngle={Math.PI / 2} />

//                     {sceneConfig && <StageModelRenderer config={sceneConfig} />}
//                     <ThreeGrid position={[0, -0.05, 0]} args={[200, 200]} cellColor="#444" sectionColor="#888" fadeDistance={100} />
//                     <mesh
//                         rotation={[-Math.PI / 2, 0, 0]}
//                         position={[0, 0, 0]}
//                         onPointerMove={handlePlanePointerMove}
//                         onClick={handlePlaneClick}
//                         onDoubleClick={handlePlaneDoubleClick}
//                     >
//                         <planeGeometry args={[200, 200]} />
//                         <meshBasicMaterial visible={false} />
//                     </mesh>

//                     {/* 3. Render Tất cả ghế */}
//                     {seats.map((seat) => {
//                         const zId = typeof seat.zone === 'object' ? seat.zone._id : seat.zone;
//                         const zInfo = zones.find(z => z._id === zId);
//                         const color = zInfo ? zInfo.color : "#fff";

//                         // Kiểm tra chọn đơn hoặc chọn nhiều
//                         const isSingleSelected = selectedSeat && selectedSeat._id === seat._id;
//                         const isMultiSelected = selectedSeats.some(s => s._id === seat._id);
//                         const isSelected = isSingleSelected || isMultiSelected;

//                         const isZoneActive = selectedZone === zId;

//                         // Xác định trạng thái đang move
//                         const isMoving = (isMovingSeat && isSingleSelected) || (isMovingMulti && isMultiSelected);

//                         // const isSelected = selectedSeat && selectedSeat._id === seat._id;
//                         // const isZoneActive = selectedZone === zId;
//                         return (
//                             <AdminSeatMesh
//                                 key={seat._id}
//                                 seat={seat}
//                                 color={color}
//                                 isSelected={isSelected}
//                                 isMoving={isMoving}
//                                 isZoneActive={isZoneActive}
//                                 onSelect={handleSeatClick}
//                                 onDoubleClick={handleSeatDoubleClick}
//                                 onContextMenu={handleSeatRightClick}
//                             />
//                         );
//                     })}

//                     {hoverPos && (selectedZone || isMovingSeat || isMovingMulti) && (
//                         <mesh position={[hoverPos.x, 0.5, hoverPos.z]}>
//                             {(isMovingSeat || isMovingMulti) ? (
//                                 <cylinderGeometry args={[0.5, 0.5, 0.2, 32]} />
//                             ) : (
//                                 <sphereGeometry args={[0.5]} />
//                             )}
//                             <meshStandardMaterial
//                                 color={(isMovingSeat || isMovingMulti) ? "#0288d1" : "#ffffff"}
//                                 transparent opacity={0.5}
//                             />
//                         </mesh>
//                     )}

//                     {cursorPos && (
//                         <mesh position={[cursorPos.x, 1, cursorPos.z]}>
//                             <sphereGeometry args={[0.5]} />
//                             <meshStandardMaterial color="#ffeb3b" emissive="#ffeb3b" emissiveIntensity={0.5} />
//                         </mesh>
//                     )}
//                 </Canvas>
//                 <Snackbar open={noti.open} autoHideDuration={3000} onClose={() => setNoti({ ...noti, open: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
//                     <Alert severity={noti.type} variant="filled">{noti.msg}</Alert>
//                 </Snackbar>

//                 <Menu
//                     open={Boolean(multiMenuAnchor)}
//                     onClose={() => setMultiMenuAnchor(null)}
//                     anchorReference="anchorPosition"
//                     anchorPosition={
//                         multiMenuAnchor
//                             ? { top: multiMenuAnchor.top, left: multiMenuAnchor.left }
//                             : undefined
//                     }
//                 >
//                     <MenuItem onClick={handleBulkMoveStart}>
//                         <ListItemIcon>
//                             <OpenWith fontSize="small" />
//                         </ListItemIcon>
//                         <ListItemText>Di chuyển ({selectedSeats.length})</ListItemText>
//                     </MenuItem>
//                     <MenuItem onClick={handleBulkDelete}>
//                         <ListItemIcon>
//                             <Delete fontSize="small" color="error" />
//                         </ListItemIcon>
//                         <ListItemText sx={{ color: 'error.main' }}>Xóa ({selectedSeats.length})</ListItemText>
//                     </MenuItem>
//                 </Menu>
//             </Grid>

//             {/* MODAL CONFIG */}
//             <Dialog open={openGenModal} onClose={() => setOpenGenModal(false)}>
//                 <DialogTitle>Tạo ghế cho: {zones.find(z => z._id === selectedZone)?.name}</DialogTitle>
//                 <DialogContent>
//                     <Typography variant="body2" gutterBottom sx={{ mb: 2 }}>
//                         Vị trí bắt đầu (Góc trên trái): [{cursorPos?.x.toFixed(1)}, {cursorPos?.z.toFixed(1)}]
//                     </Typography>
//                     <Grid container spacing={2}>
//                         <Grid size={{ xs: 12, sm: 6 }}>
//                             <TextField label="Số hàng" type="number" fullWidth value={genConfig.rows} onChange={(e) => setGenConfig({ ...genConfig, rows: Number(e.target.value) })} />
//                         </Grid>
//                         <Grid size={{ xs: 12, sm: 6 }}>
//                             <TextField label="Số ghế/hàng" type="number" fullWidth value={genConfig.cols} onChange={(e) => setGenConfig({ ...genConfig, cols: Number(e.target.value) })} />
//                         </Grid>
//                         <Grid size={{ xs: 12, sm: 6 }}>
//                             <TextField label="Khoảng cách Ngang (m)" type="number" fullWidth value={genConfig.spacingX} onChange={(e) => setGenConfig({ ...genConfig, spacingX: Number(e.target.value) })} />
//                         </Grid>
//                         <Grid size={{ xs: 12, sm: 6 }}>
//                             <TextField label="Khoảng cách Dọc (m)" type="number" fullWidth value={genConfig.spacingZ} onChange={(e) => setGenConfig({ ...genConfig, spacingZ: Number(e.target.value) })} />
//                         </Grid>
//                     </Grid>
//                 </DialogContent>
//                 <DialogActions>
//                     <Button onClick={() => setOpenGenModal(false)}>Hủy</Button>
//                     <Button onClick={handleGenerateSeats} variant="contained" color="primary">
//                         Tạo {genConfig.rows * genConfig.cols} ghế
//                     </Button>
//                 </DialogActions>
//             </Dialog>
//         </Grid>
//     );
// }