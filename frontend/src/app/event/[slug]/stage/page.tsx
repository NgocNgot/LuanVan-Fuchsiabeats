
"use client";

import React, {
    useEffect,
    useState,
    useMemo,
    useRef,
    Suspense,
} from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

// API Imports
import { getEventBySlug } from "@/api/events";
import { getStageById } from "@/api/stages"; // Cần thiết để lấy layoutUrl
import { fetchZonesByStageId } from "@/api/zones";
import { fetchEventSeatsByEventId } from "@/api/eventSeats";

// Type Imports
import { Event } from "@/types/Event";
import { Zone } from "@/types/Zone";
import { Seat } from "@/types/Seat";
import { EventSeat } from "@/types/EventSeat";
import { Stage } from "@/types/Stage"; // Đảm bảo type này có 'layoutJsonUrl'

// UI Imports
import { motion } from "framer-motion";
import Breadcrumb from "@/app/components/layout/user/Breadcrumb";
import {
    Alert,
    Button,
    CircularProgress,
    Box,
    Typography,
    Paper,
    Chip,
} from "@mui/material";

// 3D Imports
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import {
    OrbitControls,
    Html,
    Cylinder,
    Text,
    Environment,
} from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";

// Định nghĩa kiểu dữ liệu cho file stage.json
interface SeatLayout {
    seatId: string;
    position: [number, number, number];
}

interface SceneFog {
    color: string;
    near: number;
    far: number;
}

type LightConfig = {
    type: "ambient" | "directional" | "point" | "spot";
    position?: [number, number, number];
    intensity?: number;
    color?: string;
    castShadow?: boolean;
    angle?: number;
    penumbra?: number;
    target?: [number, number, number];
};

type MaterialConfig = {
    color?: string;
    metalness?: number;
    roughness?: number;
    emissive?: string;
};

type GeometryConfig = {
    id: string;
    type: "box" | "plane" | "cylinder" | "text";
    position: [number, number, number];
    scale?: [number, number, number];
    rotation?: [number, number, number];
    material?: MaterialConfig;
    receiveShadow?: boolean;
    castShadow?: boolean;
    // Dành riêng cho type 'text'
    text?: string;
    fontSize?: number;
    color?: string;
};

interface SceneConfig {
    scene: {
        environment?: string;
        fog?: SceneFog;
    };
    lights: LightConfig[];
    geometry: GeometryConfig[];
    seats: SeatLayout[];
}

// ====================================================================
// Component 3D: Ghế (SeatMesh)
// ====================================================================

function SeatMesh({
    layout,
    eventSeat,
    isBooked,
    isSelected,
    onSelect,
}: {
    layout: SeatLayout;
    eventSeat: EventSeat | undefined;
    isBooked: boolean;
    isSelected: boolean;
    onSelect: (eventSeat: EventSeat) => void;
}) {
    const [isHovered, setIsHovered] = useState(false);
    const [showInfo, setShowInfo] = useState(false);
    const meshRef = useRef<THREE.Mesh>(null!);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    const seatData = eventSeat?.seat as Seat;
    const zoneData = seatData?.zone as Zone;

    const color = useMemo(() => {
        if (isBooked) return "#6b7280";
        if (isSelected) return "#C26C85";
        if (isHovered) return "#fbcfe8";
        return "#ffffff";
    }, [isBooked, isSelected, isHovered]);
    const showTooltip = () => {
        // Hiển thị tooltip
        setShowInfo(true);
        // Nếu có timer cũ, hủy nó đi
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        // Đặt timer mới 2.5 giây
        timeoutRef.current = setTimeout(() => {
            setShowInfo(false);
            timeoutRef.current = null;
        }, 2500); // 2.5 giây
    };

    const handleClick = (e: any) => {
        e.stopPropagation();
        if (eventSeat && !isBooked) {
            onSelect(eventSeat); // Chỉ click mới chọn vé
        }
        showTooltip(); // Hiển thị tooltip khi click
    };

    // Xử lý hover
    const handlePointerOver = (e: any) => {
        e.stopPropagation();
        setIsHovered(true); // Đổi màu ngay
        showTooltip(); // Hiển thị tooltip khi hover
    };

    // Xử lý hết hover
    const handlePointerOut = () => {
        setIsHovered(false); // Đổi màu về cũ
        // Không làm gì với 'showInfo' hoặc timer
        // Tooltip sẽ tự tắt sau 2.5 giây
    };

    useFrame(() => {
        // Hiệu ứng nảy nhẹ khi được chọn
        meshRef.current.scale.y = THREE.MathUtils.lerp(
            meshRef.current.scale.y,
            isSelected ? 1.2 : 1,
            0.15
        );
    });

    useEffect(() => {
        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, []);

    return (
        <Cylinder
            ref={meshRef}
            args={[0.5, 0.5, 0.2, 16]} // Kích thước ghế (bán kính trên, bán kính dưới, chiều cao, số cạnh)
            position={layout.position}
            onClick={handleClick}
            onPointerOver={handlePointerOver}
            onPointerOut={handlePointerOut}
            castShadow
        >
            <meshStandardMaterial color={color} metalness={0.3} roughness={0.5} />

            {/* Tooltip thông tin ghế */}
            {showInfo && eventSeat && (
                <Html position={[0, 2, 0]} wrapperClass="seat-tooltip" center>
                    <Paper
                        elevation={3}
                        sx={{ p: 1, minWidth: "150px", pointerEvents: "none" }}
                    >
                        <Typography variant="body2" fontWeight="bold">
                            Ghế: {seatData?.seatNumber}
                        </Typography>
                        <Typography variant="caption">Zone: {zoneData?.name}</Typography>
                        <Chip
                            label={`${zoneData?.price.toLocaleString("vi-VN")} VND`}
                            color="secondary"
                            size="small"
                            sx={{ mt: 0.5, backgroundColor: "#C26C85" }}
                        />
                    </Paper>
                </Html>
            )}
        </Cylinder>
    );
}

// ====================================================================
// Component 3D: Sân khấu (Stage3DViewer)
// ====================================================================
function DynamicLights({ lights }: { lights: LightConfig[] }) {
    const lightRefs = useRef<(THREE.Light | null)[]>([]);

    useEffect(() => {
        lightRefs.current.forEach(light => {
            if (light && (light as THREE.SpotLight).target) {
                const spotLight = light as THREE.SpotLight;
                const config = lights.find(l => l.type === 'spot' && l.position === spotLight.position.toArray());
                if (config?.target) {
                    spotLight.target.position.set(...config.target);
                    spotLight.target.updateMatrixWorld();
                }
            }
        });
    }, [lights]);

    return (
        <>
            {lights.map((config, i) => {
                switch (config.type) {
                    case "ambient":
                        return <ambientLight key={i} intensity={config.intensity} color={config.color} />;
                    case "directional":
                        return (
                            <directionalLight
                                key={i}
                                position={config.position}
                                intensity={config.intensity}
                                color={config.color}
                                castShadow={config.castShadow}
                            />
                        );
                    case "point":
                        return (
                            <pointLight
                                key={i}
                                position={config.position}
                                intensity={config.intensity}
                                color={config.color}
                                castShadow={config.castShadow}
                            />
                        );
                    case "spot":
                        return (
                            <spotLight
                                ref={el => lightRefs.current[i] = el}
                                key={i}
                                position={config.position}
                                intensity={config.intensity}
                                color={config.color}
                                angle={config.angle}
                                penumbra={config.penumbra}
                                castShadow={config.castShadow}
                            />
                        );
                    default:
                        return null;
                }
            })}
        </>
    );
}

// Component render Hình khối động
function DynamicGeometry({ geometry }: { geometry: GeometryConfig[] }) {
    const getGeometry = (config: GeometryConfig) => {
        const scale = config.scale || [1, 1, 1];
        switch (config.type) {
            case "box":
                return <boxGeometry args={scale} />;
            case "plane":
                return <planeGeometry args={[scale[0], scale[1]]} />; // Plane chỉ dùng x, y
            case "cylinder":
                return <cylinderGeometry args={[scale[0], scale[1], scale[2], 32]} />;
            default:
                return null;
        }
    };

    return (
        <group>
            {geometry.map((config) => {
                if (config.type === "text") {
                    return (
                        <Text
                            key={config.id}
                            position={config.position}
                            fontSize={config.fontSize || 1}
                            color={config.color || "#fff"}
                            anchorX="center"
                        >
                            {config.text}
                        </Text>
                    );
                }

                return (
                    <mesh
                        key={config.id}
                        position={config.position}
                        rotation={config.rotation || [0, 0, 0]}
                        receiveShadow={config.receiveShadow}
                        castShadow={config.castShadow}
                    >
                        {getGeometry(config)}
                        <meshStandardMaterial {...config.material} />
                    </mesh>
                );
            })}
        </group>
    );
}


function Stage3DViewer({
    // stage,
    // event,
    // zones,
    sceneConfig,
    eventSeats,
    selectedEventSeats,
    onSelectEventSeat,
}: {
    // stage: Stage;
    // event: Event;
    // zones: Zone[];
    sceneConfig: SceneConfig;
    eventSeats: EventSeat[];
    selectedEventSeats: EventSeat[];
    onSelectEventSeat: (eventSeat: EventSeat) => void;
}) {
    const seatLayouts = sceneConfig.seats;
    // 2. Tạo Map để tra cứu EventSeat từ SeatId (tối ưu hiệu năng)
    const eventSeatMap = useMemo(() => {
        return new Map(
            eventSeats.map((es) => {
                const seatId = typeof es.seat === "string" ? es.seat : (es.seat as Seat)?._id;
                return [seatId, es];
            })
        );
    }, [eventSeats]);

    // 3. Tạo Set để tra cứu các ghế đã chọn
    const selectedEventSeatIds = useMemo(() => {
        return new Set(selectedEventSeats.map((es) => es._id));
    }, [selectedEventSeats]);

    // if (loadingLayout) {
    //     return (
    //         <Box className="text-center p-10">
    //             <CircularProgress />
    //             <Typography className="mt-2">Đang tải sơ đồ 3D...</Typography>
    //         </Box>
    //     );
    // }

    // if (layoutError) {
    //     return (
    //         <Alert severity="error" className="m-4">
    //             {layoutError}
    //         </Alert>
    //     );
    // }

    return (
        <Box
            sx={{
                height: "100vh",
                minHeight: "400px",
                width: "100%",
                backgroundColor: "#111",
                borderRadius: "8px",
                position: "relative",
            }}
        >
            {/* Chú thích (Giữ nguyên) */}
            <Box
                sx={{
                    position: "absolute",
                    top: 10,
                    left: 10,
                    zIndex: 10,
                    display: "flex",
                    gap: 2,
                    backgroundColor: "rgba(0,0,0,0.3)",
                    padding: "8px",
                    borderRadius: "4px",
                }}
            >
                <div className="flex items-center gap-1 text-white text-xs">
                    <div className="w-3 h-3 rounded-full bg-white" /> Trống
                </div>
                <div className="flex items-center gap-1 text-white text-xs">
                    <div className="w-3 h-3 rounded-full bg-[#C26C85]" /> Đang chọn
                </div>
                <div className="flex items-center gap-1 text-white text-xs">
                    <div className="w-3 h-3 rounded-full bg-gray-500" /> Đã đặt
                </div>
            </Box>

            <Canvas
                shadows
                camera={{ position: [0, 15, 20], fov: 50 }}
                gl={{ antialias: true, powerPreference: "high-performance" }}
                performance={{ min: 0.5 }}
            >
                <Suspense
                    fallback={
                        <Html center>
                            <CircularProgress />
                        </Html>
                    }
                >
                    {/* ===== PHẦN 1: CÁC ĐỐI TƯỢNG 3D CỦA SCENE ===== */}

                    {/* Sương mù (Fog) - Đặt ở đây là đúng */}
                    {sceneConfig.scene.fog && (
                        <fog attach="fog" args={[
                            sceneConfig.scene.fog.color,
                            sceneConfig.scene.fog.near,
                            sceneConfig.scene.fog.far
                        ]} />
                    )}

                    {/* Môi trường (Environment) */}
                    <Environment preset={sceneConfig.scene.environment as any || "city"} />

                    {/* Render Ánh sáng động */}
                    <DynamicLights lights={sceneConfig.lights} />

                    {/* Render Hình khối động (Sân khấu, sàn...) */}
                    <DynamicGeometry geometry={sceneConfig.geometry} />

                    {/* Render các ghế (group này là đúng) */}
                    <group>
                        {seatLayouts.map((layout) => {
                            const eventSeat = eventSeatMap.get(layout.seatId);
                            const isBooked = eventSeat ? eventSeat.isBooked : true;
                            const isSelected = eventSeat
                                ? selectedEventSeatIds.has(eventSeat._id)
                                : false;

                            return (
                                <SeatMesh
                                    key={layout.seatId}
                                    layout={layout}
                                    eventSeat={eventSeat}
                                    isBooked={isBooked}
                                    isSelected={isSelected}
                                    onSelect={onSelectEventSeat}
                                />
                            );
                        })}
                    </group>

                    {/* ===== PHẦN 2: HIỆU ỨNG HẬU KỲ (POST-PROCESSING) ===== */}
                    <EffectComposer>
                        <Bloom
                            intensity={0.5}
                            luminanceThreshold={0.7}
                            luminanceSmoothing={0.025}
                        />
                        {/* Bạn có thể thêm các hiệu ứng khác vào đây, ví dụ: <Noise /> */}
                    </EffectComposer>

                    {/* ===== PHẦN 3: ĐIỀU KHIỂN (CONTROLS) ===== */}
                    {/* OrbitControls nên nằm ngoài EffectComposer */}
                    <OrbitControls
                        enablePan={true}
                        enableZoom={true}
                        enableRotate={true}
                        minDistance={5} // Zoom gần nhất
                        maxDistance={50} // Zoom xa nhất
                        target={[0, 0, 0]} // Vị trí camera nhìn vào
                    />
                </Suspense>
            </Canvas>
        </Box>
    );
}

function CheckoutBar({
    selectedEventSeats,
    onCheckout,
    onClear,
}: {
    selectedEventSeats: EventSeat[];
    onCheckout: () => void;
    onClear: () => void;
}) {
    const { total, count } = useMemo(() => {
        let c = selectedEventSeats.length;
        let t = selectedEventSeats.reduce((acc, es) => {
            const price = (es.seat as Seat)?.zone?.price || 0;
            return acc + price;
        }, 0);
        return { total: t, count: c };
    }, [selectedEventSeats]);

    if (count === 0) return null;

    return (
        <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="fixed bottom-4 left-1/2 -translate-x-1/2 w-11/12 md:w-auto md:min-w-[500px] bg-gray-800 text-white p-4 rounded-xl shadow-lg z-50 flex items-center justify-between gap-4"
        >
            <div>
                <p className="font-semibold">{count} vé đã chọn</p>
                <p className="text-lg font-bold text-dark-pink">
                    {total.toLocaleString("vi-VN")} VND
                </p>
            </div>
            <Button
                variant="outlined"
                onClick={onClear}
                size="small"
                sx={{ color: "white", borderColor: "gray", "&:hover": { borderColor: "white" } }}
            >
                Bỏ chọn
            </Button>
            <Button
                variant="contained"
                onClick={onCheckout}
                sx={{ bgcolor: "#C26C85", "&:hover": { bgcolor: "#FDA4AF" } }}
            >
                Thanh toán
            </Button>
        </motion.div>
    );
}

// ====================================================================
// Component Trang chính (EventStagePage)

export default function EventStagePage() {
    const params = useParams();
    const router = useRouter();
    const { user } = useAuth();
    const slug = params.slug as string;

    const [event, setEvent] = useState<Event | null>(null);
    // const [stage, setStage] = useState<Stage | null>(null); // <-- State mới cho stage 3D
    const [sceneConfig, setSceneConfig] = useState<SceneConfig | null>(null); // <-- THÊM MỚI
    const [zones, setZones] = useState<Zone[]>([]);
    const [eventSeats, setEventSeats] = useState<EventSeat[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [selectedEventSeats, setSelectedEventSeats] = useState<EventSeat[]>([]);
    const [checkoutError, setCheckoutError] = useState<string | null>(null);

    useEffect(() => {
        if (slug) {
            const loadEventData = async () => {
                try {
                    setLoading(true);
                    setError(null);
                    setCheckoutError(null);

                    // 1. Lấy thông tin sự kiện
                    const eventData = await getEventBySlug(slug);
                    setEvent(eventData);

                    const stageId =
                        typeof eventData.stage === "object"
                            ? (eventData.stage as any)?._id
                            : eventData.stage;

                    if (stageId) {
                        const stageData = await getStageById(stageId);
                        if (!stageData.modelUrl) {
                            throw new Error("Không tìm thấy cấu hình 3D (modelUrl) cho sân khấu này.");
                        }

                        // 3. TẢI FILE JSON CẤU HÌNH SÂN KHẤU
                        const response = await fetch(stageData.modelUrl);
                        if (!response.ok) {
                            throw new Error(`Không thể tải file cấu hình 3D: ${response.statusText}`);
                        }
                        const configData: SceneConfig = await response.json();

                        if (!configData.seats || !configData.geometry || !configData.lights) {
                            throw new Error("File cấu hình 3D không hợp lệ. Thiếu 'seats', 'geometry' hoặc 'lights'.");
                        }
                        setSceneConfig(configData);
                        const zonesData = await fetchZonesByStageId(stageId);
                        setZones(zonesData);
                    } else {
                        setZones([]);
                        throw new Error("Sự kiện này không có thông tin sân khấu.");
                    }

                    // 4. Lấy tất cả EventSeats (vé) của sự kiện
                    const eventSeatsData = await fetchEventSeatsByEventId(eventData._id);
                    setEventSeats(eventSeatsData);

                } catch (err: any) {
                    setError(err.message || "Không thể tải dữ liệu sự kiện.");
                } finally {
                    setLoading(false);
                }
            };
            loadEventData();
        }
    }, [slug]);

    // Logic chọn vé (không đổi)
    const handleSelectEventSeat = (eventSeat: EventSeat) => {
        setSelectedEventSeats((prev) => {
            const isSelected = prev.some((s) => s._id === eventSeat._id);
            if (isSelected) {
                return prev.filter((s) => s._id !== eventSeat._id);
            } else {
                return [...prev, eventSeat];
            }
        });
    };

    // Logic thanh toán (không đổi)
    const handleCheckout = () => {
        setCheckoutError(null);
        if (!user) {
            setCheckoutError("Vui lòng đăng nhập để tiếp tục đặt vé.");
            return;
        }
        if (selectedEventSeats.length === 0) {
            setCheckoutError("Bạn chưa chọn vé nào.");
            return;
        }
        sessionStorage.setItem("selectedSeats", JSON.stringify(selectedEventSeats));
        sessionStorage.setItem("bookingEventId", event!._id);
        router.push("/booking");
    };

    // Logic bỏ chọn (không đổi)
    const handleClearSelection = () => {
        setSelectedEventSeats([]);
    };

    if (loading) {
        return (
            <div className="container mx-auto px-10 py-20 text-center">
                <CircularProgress /> Đang tải...
            </div>
        );
    }
    if (error) {
        return (
            <div className="container mx-auto px-10 py-20 text-center">
                <Alert severity="error">{error}</Alert>
            </div>
        );
    }
    if (!event || !sceneConfig) {
        return (
            <div className="container mx-auto px-10 py-20 text-center">
                Không tìm thấy thông tin sự kiện hoặc sân khấu.
            </div>
        );
    }

    const breadcrumbItems = [
        { name: "Sự kiện", href: "/events" },
        { name: event.name, href: `/event/${event.slug}` },
        { name: "Đặt vé", href: `/event/${event.slug}/stage` },
    ];

    return (
        <div className="container mx-auto px-10 text-gray-800 mb-12 bg-white">
            <Breadcrumb items={breadcrumbItems} />
            <div className="mt-4">
                {checkoutError && (
                    <Alert severity="error" className="mb-4">
                        {checkoutError}
                    </Alert>
                )}

                <Stage3DViewer
                    sceneConfig={sceneConfig}
                    eventSeats={eventSeats}
                    selectedEventSeats={selectedEventSeats}
                    onSelectEventSeat={handleSelectEventSeat}
                />
            </div>

            <CheckoutBar
                selectedEventSeats={selectedEventSeats}
                onCheckout={handleCheckout}
                onClear={handleClearSelection}
            />
        </div>
    );
}