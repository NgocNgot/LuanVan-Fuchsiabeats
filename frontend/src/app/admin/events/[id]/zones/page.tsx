"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Cookies from "js-cookie";
import {
    Box, Typography, Button, CircularProgress, Alert, Paper, List, ListItem, ListItemButton, ListItemText, ListItemIcon, Snackbar, IconButton, TextField
} from "@mui/material";
import { Save, ArrowBack, Circle, Refresh, Add } from "@mui/icons-material";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Grid, Environment } from "@react-three/drei";
import * as THREE from "three";

import { getEventById, updateEvent } from "@/api/events";
import { getStageById } from "@/api/stages";
import { fetchZonesByIds, updateZone, createZone } from "@/api/zones";
import { fetchSeatsByStageId } from "@/api/seats";
import { fetchEventSeatsByEventId } from "@/api/eventSeats";

import { Event } from "@/types/Event";
import { Zone } from "@/types/Zone";
import { Seat } from "@/types/Seat";

// Render Model Sân Khấu
const StageModelRenderer = ({ config }: { config: any }) => {
    if (!config || !config.geometry) return null;
    return (
        <group>
            {config.geometry.map((geo: any) => {
                if (geo.id === "floor") return null; // Ẩn sàn mặc định nếu muốn dùng Grid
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
            {/* Render Lights từ config nếu có */}
            {config.lights && config.lights.map((light: any, idx: number) => {
                const pos = light.position ? new THREE.Vector3(...light.position) : new THREE.Vector3(0, 10, 0);
                if (light.type === 'directional') return <directionalLight key={idx} position={pos} intensity={light.intensity} />;
                if (light.type === 'point') return <pointLight key={idx} position={pos} intensity={light.intensity} color={light.color} />;
                return null;
            })}
        </group>
    );
};

// Render Ghế
const SeatMesh = ({ seat, color, isSelected, isBooked, onClick }: any) => {
    const posY = isSelected ? 0.8 : 0.1;
    let opacity = 0.9;
    if (isBooked) opacity = 0.6;
    if (isSelected) opacity = 1;
    return (
        <mesh
            position={[seat.position.x, posY, seat.position.z]}
            onClick={(e) => { e.stopPropagation(); onClick(); }}
        >
            <cylinderGeometry args={[0.5, 0.5, 0.2, 32]} />
            <meshStandardMaterial
                color={color}
                transparent
                opacity={opacity}
                emissive={isSelected ? color : "#000"}
                emissiveIntensity={isSelected ? 1 : 0}
            />
        </mesh>
    );
};

export default function EventZoneMapperPage() {
    const { id } = useParams() as { id: string };
    const router = useRouter();
    const token = Cookies.get("token");

    // Data State
    const [event, setEvent] = useState<Event | null>(null);
    const [seats, setSeats] = useState<Seat[]>([]);
    const [zones, setZones] = useState<Zone[]>([]);
    const [sceneConfig, setSceneConfig] = useState<any>(null);
    const [bookedSeatIds, setBookedSeatIds] = useState<Set<string>>(new Set());

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" as "success" | "error" });

    const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);
    const [zoneSeatsMap, setZoneSeatsMap] = useState<Record<string, string[]>>({});

    const [newZoneName, setNewZoneName] = useState("");
    const [isCreatingZone, setIsCreatingZone] = useState(false);
    // Load Data
    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                const [eventData, eventSeatsData] = await Promise.all([
                    getEventById(id),
                    fetchEventSeatsByEventId(id)
                ]);
                setEvent(eventData);
                const bookedSet = new Set<string>();
                eventSeatsData.forEach((es: any) => {
                    if (es.isBooked) {
                        // Xử lý trường hợp seat là object hoặc string ID
                        const seatId = typeof es.seat === 'object' ? es.seat._id : es.seat;
                        if (seatId) bookedSet.add(seatId);
                    }
                });
                setBookedSeatIds(bookedSet);

                if (!eventData.stage) throw new Error("Sự kiện này chưa có Stage (Sân khấu)");
                const stageId = typeof eventData.stage === 'object' ? eventData.stage._id : eventData.stage;
                const stageFullData = await getStageById(stageId);

                // 3. Tải Model 3D nếu có
                if (stageFullData.modelUrl) {
                    try {
                        const res = await fetch(stageFullData.modelUrl);
                        const config = await res.json();
                        setSceneConfig(config);
                    } catch (e) { console.error("Lỗi tải model 3D:", e); }
                }

                // 4. Get All Seats of the Stage
                const seatsData = await fetchSeatsByStageId(stageId);
                setSeats(seatsData);

                // 5. Get Zones of the Event
                let zonesData: Zone[] = [];
                if (eventData.zones && eventData.zones.length > 0) {
                    if (typeof eventData.zones[0] === 'object') {
                        zonesData = eventData.zones as any;
                    } else {
                        zonesData = await fetchZonesByIds(eventData.zones as any);
                    }
                }
                setZones(zonesData);

                // 6. Initialize Draft State
                const savedDraft = localStorage.getItem(`event-zones-draft-${id}`);
                if (savedDraft) {
                    setZoneSeatsMap(JSON.parse(savedDraft));
                    setSnackbar({ open: true, message: "Đã khôi phục bản nháp", severity: "success" });
                } else {
                    const initialMap: Record<string, string[]> = {};
                    zonesData.forEach(z => {
                        initialMap[z._id] = z.seats.map((s: any) => (s._id ? s._id : s));
                    });
                    setZoneSeatsMap(initialMap);
                }

            } catch (err: any) {
                console.error(err);
                setError(err.message || "Lỗi tải dữ liệu");
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [id]);

    // Save Draft to LocalStorage
    useEffect(() => {
        if (!loading && Object.keys(zoneSeatsMap).length > 0) {
            localStorage.setItem(`event-zones-draft-${id}`, JSON.stringify(zoneSeatsMap));
        }
    }, [zoneSeatsMap, id, loading]);

    const handleAddZone = async () => {
        if (!newZoneName.trim()) return;
        if (!event) return;

        try {
            setIsCreatingZone(true);
            const stageId = typeof event.stage === 'object' ? event.stage._id : event.stage;
            // Danh sách các màu cơ bản
            const palette = [
                "#FF0000",
                "#0000FF",
                "#00AA00",
                "#FFA500",
                "#FFD700",
                "#800080",
                "#00FFFF",
                "#FF00FF",
                "#FF1493",
                "#4169E1",
                "#FF4500",
                "#32CD32",
            ];
            const randomColor = palette[Math.floor(Math.random() * palette.length)];
            const res = await createZone({
                name: newZoneName,
                stage: stageId,
                color: randomColor,
                seats: [],
                type: "Standing",
                price: 0,
                benefits: ""
            }, token);

            const newZone = (res as any).data || res;
            const currentZoneIds = zones.map(z => z._id);
            await updateEvent(event._id, {
                zones: [...currentZoneIds, newZone._id]
            }, token as string);

            setZones(prev => [...prev, newZone]);
            setNewZoneName("");
            setSnackbar({ open: true, message: "Tạo Zone mới thành công", severity: "success" });

        } catch (err: any) {
            console.error(err);
            setSnackbar({ open: true, message: "Lỗi tạo Zone: " + err.message, severity: "error" });
        } finally {
            setIsCreatingZone(false);
        }
    };

    // Handler: Click Seat in 3D
    const handleSeatClick = (seatId: string) => {
        if (!selectedZoneId) {
            setSnackbar({ open: true, message: "Vui lòng chọn một Zone bên trái để gán ghế!", severity: "error" });
            return;
        }

        setZoneSeatsMap(prev => {
            const newMap = { ...prev };
            const currentZoneSeats = new Set(newMap[selectedZoneId] || []);

            if (currentZoneSeats.has(seatId)) {
                currentZoneSeats.delete(seatId);
            } else {
                // Xóa ghế khỏi zone cũ nếu đã gán trước đó
                Object.keys(newMap).forEach(zId => {
                    if (zId !== selectedZoneId) {
                        newMap[zId] = newMap[zId].filter(sId => sId !== seatId);
                    }
                });
                currentZoneSeats.add(seatId);
            }

            newMap[selectedZoneId] = Array.from(currentZoneSeats);
            return newMap;
        });
    };

    // Handler: Save to DB
    const handleSaveChanges = async () => {
        if (!token) return;
        try {
            setLoading(true);
            const updatePromises = zones.map(zone => {
                const seatIds = zoneSeatsMap[zone._id] || [];
                return updateZone(zone._id, {
                    seats: seatIds as any,
                    eventId: id
                }, token);
            });

            await Promise.all(updatePromises);
            localStorage.removeItem(`event-zones-draft-${id}`);
            setSnackbar({ open: true, message: "Lưu thành công!", severity: "success" });
        } catch (err: any) {
            setSnackbar({ open: true, message: "Lưu thất bại: " + err.message, severity: "error" });
        } finally {
            setLoading(false);
        }
    };

    const handleClearDraft = () => {
        if (confirm("Bạn có chắc muốn xóa bản nháp?")) {
            localStorage.removeItem(`event-zones-draft-${id}`);
            window.location.reload();
        }
    };

    const getSeatColor = (seatId: string) => {
        for (const zone of zones) {
            const zoneSeats = zoneSeatsMap[zone._id];
            if (zoneSeats && zoneSeats.includes(seatId)) {
                return zone.color || "#cccccc";
            }
        }
        return "#e0e0e0";
    };

    const isSeatSelectedInCurrentZone = (seatId: string) => {
        if (!selectedZoneId) return false;
        return zoneSeatsMap[selectedZoneId]?.includes(seatId);
    }

    if (loading && seats.length === 0) return <Box className="flex h-screen items-center justify-center"><CircularProgress /></Box>;
    if (error) return <Alert severity="error">{error}</Alert>;

    return (
        <Box sx={{ display: 'flex', width: '100%', height: 'calc(100vh - 48px)', overflow: 'hidden' }}>
            {/* Sidebar */}
            <Paper
                square
                elevation={3}
                sx={{
                    width: 280,
                    display: 'flex',
                    flexDirection: 'column',
                    zIndex: 10,
                    height: '100%',
                }}
            >
                <Box sx={{ px: 2, py: 1 }}>
                    <Button startIcon={<ArrowBack />} onClick={() => router.back()} sx={{ mb: 1 }}>Quay lại</Button>
                    <Typography variant="body1" fontWeight="bold">{event?.name}</Typography>
                    <Typography variant="body2" color="text.secondary">Chọn Zone để gán ghế</Typography>
                </Box>
                <Box sx={{ p: 1, display: 'flex', gap: 1, borderBottom: '1px solid #eee' }}>
                    <TextField
                        size="small"
                        placeholder="Tên Zone mới..."
                        fullWidth
                        value={newZoneName}
                        onChange={(e) => setNewZoneName(e.target.value)}
                        disabled={isCreatingZone}
                    />
                    <IconButton
                        color="primary"
                        onClick={handleAddZone}
                        disabled={!newZoneName.trim() || isCreatingZone}
                        sx={{ bgcolor: 'white', border: '1px solid #ddd', borderRadius: 1 }}
                    >
                        {isCreatingZone ? <CircularProgress size={20} /> : <Add />}
                    </IconButton>
                </Box>

                <List sx={{ flex: 1, overflowY: 'auto' }} dense>
                    {zones.map((zone) => {
                        const assignedSeats = zoneSeatsMap[zone._id] || [];
                        const totalSeats = assignedSeats.length;
                        const soldSeats = assignedSeats.filter(sId => bookedSeatIds.has(sId)).length;

                        //const count = zoneSeatsMap[zone._id]?.length || 0;
                        const isSelected = selectedZoneId === zone._id;
                        return (
                            <ListItem key={zone._id} disablePadding>
                                <ListItemButton
                                    selected={isSelected}
                                    onClick={() => setSelectedZoneId(zone._id)}
                                    sx={{
                                        borderLeft: isSelected ? `6px solid ${zone.color}` : '6px solid transparent',
                                    }}
                                >
                                    <ListItemIcon sx={{ minWidth: 30 }}><Circle sx={{ color: zone.color, fontSize: 16 }} /></ListItemIcon>
                                    <ListItemText primary={zone.name} secondary={`${totalSeats} ghế (${soldSeats} đã bán)`} />
                                </ListItemButton>
                            </ListItem>
                        );
                    })}
                </List>

                <Box sx={{ px: 2, py: 1, borderTop: '1px solid #eee', display: 'flex', gap: 1, flexDirection: 'column' }}>
                    <Button variant="contained" color="primary" fullWidth startIcon={<Save />} onClick={handleSaveChanges} disabled={loading}>{loading ? "Đang lưu..." : "Lưu Thay Đổi"}</Button>
                    <Button variant="outlined" color="error" fullWidth startIcon={<Refresh />} onClick={handleClearDraft}>Reset Bản Nháp</Button>
                </Box>
            </Paper >

            {/* Main 3D View */}
            < Box sx={{ flex: 1, position: 'relative', bgcolor: '#111', height: '100%' }
            }>
                <Canvas shadows camera={{ position: [0, 60, 60], fov: 45 }}>
                    <Environment preset="city" />
                    <OrbitControls makeDefault maxPolarAngle={Math.PI / 2} />

                    {/* Render Model Sân Khấu */}
                    {sceneConfig && <StageModelRenderer config={sceneConfig} />}

                    {/* Grid Sàn (giống trang Design) */}
                    <Grid position={[0, -0.05, 0]} args={[200, 200]} cellColor="#444" sectionColor="#888" />

                    <group>
                        {seats.map((seat) => {
                            const color = getSeatColor(seat._id);
                            const isHighlighted = isSeatSelectedInCurrentZone(seat._id);
                            const isBooked = bookedSeatIds.has(seat._id);

                            return (
                                <SeatMesh
                                    key={seat._id}
                                    seat={seat}
                                    color={color}
                                    isSelected={isHighlighted}
                                    isBooked={isBooked}
                                    onClick={() => handleSeatClick(seat._id)}
                                />
                            );
                        })}
                    </group>
                </Canvas>

                {
                    !selectedZoneId && (
                        <Box sx={{ position: 'absolute', top: 20, left: '50%', transform: 'translateX(-50%)', bgcolor: 'rgba(0,0,0,0.7)', color: 'white', p: 1, borderRadius: 1 }}>
                            <Typography variant="body2">Vui lòng chọn một Zone để bắt đầu gán ghế</Typography>
                        </Box>
                    )
                }
            </Box >

            <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
                <Alert severity={snackbar.severity as any} onClose={() => setSnackbar({ ...snackbar, open: false })}>{snackbar.message}</Alert>
            </Snackbar>
        </Box >
    );
}