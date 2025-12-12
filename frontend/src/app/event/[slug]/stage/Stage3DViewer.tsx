"use client";

import React, {
    useEffect,
    useState,
    useMemo,
    useRef,
    Suspense,
} from "react";
import {
    Box,
    Typography,
    Paper,
    CircularProgress,
} from "@mui/material";

import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
    OrbitControls,
    Html,
    Cylinder,
    Text,
    Environment,
} from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";

import { EventSeat } from "@/types/EventSeat";
import { Seat } from "@/types/Seat";
import { Zone } from "@/types/Zone";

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
    text?: string;
    fontSize?: number;
    color?: string;
};

export interface SceneConfig {
    scene: {
        environment?: string;
        fog?: SceneFog;
    };
    lights: LightConfig[];
    geometry: GeometryConfig[];
}

function SeatMesh({
    eventSeat,
    zone,
    isBooked,
    isSelected,
    onSelect,
    onShowInfo,
}: {
    eventSeat: EventSeat;
    zone: Zone | undefined;
    isBooked: boolean;
    isSelected: boolean;
    onSelect: (eventSeat: EventSeat) => void;
    onShowInfo: (eventSeat: EventSeat | null) => void;
}) {
    const [isHovered, setIsHovered] = useState(false);
    const meshRef = useRef<THREE.Mesh>(null!);
    const seatData = eventSeat.seat as Seat;
    const position: [number, number, number] = [
        seatData.position.x,
        seatData.position.y,
        seatData.position.z
    ];

    const color = useMemo(() => {
        if (isSelected) return "#C26C85";
        if (isHovered) return "#fbcfe8";
        return zone?.color || "#ffffff";
    }, [isSelected, isHovered, zone]);
    const opacity = useMemo(() => {
        if (isSelected || isHovered || isBooked) return 1;
        return 0.3;
    }, [isBooked, isSelected, isHovered]);
    const handleClick = (e: any) => {
        e.stopPropagation();
        if (!isBooked) {
            onSelect(eventSeat);
        }
        onShowInfo(eventSeat);
    };

    const handlePointerOver = (e: any) => {
        e.stopPropagation();
        setIsHovered(true);
        onShowInfo(eventSeat);
    };

    const handlePointerOut = () => {
        setIsHovered(false);
    };

    useFrame(() => {
        if (meshRef.current) {
            meshRef.current.scale.y = THREE.MathUtils.lerp(
                meshRef.current.scale.y,
                isSelected ? 1.5 : 1,
                0.15
            );
        }
    });

    return (
        <Cylinder
            ref={meshRef}
            args={[0.5, 0.5, 1.5, 16]}
            position={position}
            onClick={handleClick}
            onPointerOver={handlePointerOver}
            onPointerOut={handlePointerOut}
            castShadow
        >
            <meshStandardMaterial color={color} metalness={0.3} roughness={0.5} transparent={true} opacity={opacity} />
        </Cylinder>
    );
}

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

function DynamicGeometry({ geometry }: { geometry: GeometryConfig[] }) {
    const getGeometry = (config: GeometryConfig) => {
        const scale = config.scale || [1, 1, 1];
        switch (config.type) {
            case "box":
                return <boxGeometry args={scale} />;
            case "plane":
                return <planeGeometry args={[scale[0], scale[1]]} />;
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

function CameraController({
    targetPosition,
    controlsRef,
    onMoveEnd,
}: {
    targetPosition: THREE.Vector3 | null;
    controlsRef: React.RefObject<any>;
    onMoveEnd: () => void;
}) {
    const { camera } = useThree();

    useFrame((state, delta) => {
        const controls = controlsRef.current;
        if (!controls) return;

        if (targetPosition) {
            const idealCamPos = new THREE.Vector3(
                targetPosition.x,
                targetPosition.y + 1.6,
                targetPosition.z + 1
            );
            const idealLookAt = new THREE.Vector3(
                0,
                1.8,
                0
            );

            const posDistance = camera.position.distanceTo(idealCamPos);
            const targetDistance = controls.target.distanceTo(idealLookAt);
            const lerpSpeed = delta * 3.0;

            if (posDistance > 0.05 || targetDistance > 0.05) {
                camera.position.lerp(idealCamPos, lerpSpeed);
                controls.target.lerp(idealLookAt, lerpSpeed);
            } else {
                camera.position.copy(idealCamPos);
                controls.target.copy(idealLookAt);
                onMoveEnd();
            }
            controls.update();
        }
    });

    return null;
}

export interface Stage3DViewerProps {
    sceneConfig: SceneConfig;
    eventSeats: EventSeat[];
    zones: Zone[];
    selectedEventSeats: EventSeat[];
    onSelectEventSeat: (eventSeat: EventSeat) => void;
    infoSeat: EventSeat | null;
    onShowInfo: (eventSeat: EventSeat | null) => void;
}

export default function Stage3DViewer({
    sceneConfig,
    eventSeats,
    zones,
    selectedEventSeats,
    onSelectEventSeat,
    infoSeat,
    onShowInfo,
}: Stage3DViewerProps) {
    const controlsRef = useRef<any>(null);
    const [cameraTarget, setCameraTarget] = useState<THREE.Vector3 | null>(null);

    const selectedEventSeatIds = useMemo(() => {
        return new Set(selectedEventSeats.map((es) => es._id));
    }, [selectedEventSeats]);

    const fillPercentage = useMemo(() => {
        if (!eventSeats || eventSeats.length === 0) return 0;
        const bookedCount = eventSeats.filter(es => es.isBooked).length;
        return Math.round((bookedCount / eventSeats.length) * 100);
    }, [eventSeats]);

    const handleCameraMoveEnd = () => {
        setCameraTarget(null);
    };

    const getZoneInfo = (eventSeat: EventSeat | null) => {
        if (!eventSeat) return null;
        const seat = eventSeat.seat as Seat;
        return zones.find(z => z.seats.includes(seat._id));
    };

    const currentZone = getZoneInfo(infoSeat);

    return (
        <Box
            sx={{
                height: "80vh",
                minHeight: "540px",
                width: "100%",
                backgroundColor: "#111",
                borderRadius: "10px",
                position: "relative",
                paddingBottom: "10px",
            }}
        >
            {/* Chú thích */}
            <Box
                sx={{
                    position: "absolute",
                    top: 10,
                    left: 10,
                    zIndex: 10,
                    backgroundColor: "rgba(0,0,0,0.5)",
                    padding: "8px 12px",
                    borderRadius: "6px",
                    backdropFilter: "blur(4px)"
                }}
            >
                <Typography variant="body2" sx={{ color: "white", fontWeight: "bold" }}>
                    Sân khấu đầy {fillPercentage}%
                </Typography>
            </Box>

            {/* Tooltip */}
            {infoSeat && currentZone && (
                <Box
                    sx={{
                        position: "absolute",
                        top: "10px",
                        right: "10px",
                        zIndex: 20,
                        pointerEvents: "none",
                    }}
                >
                    <Paper
                        elevation={3}
                        sx={{
                            p: 1, minWidth: "180px", backgroundColor: "rgba(0,0,0,0.7)", color: '#fff',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 1
                        }}
                    >
                        {infoSeat.isBooked ? (
                            <div className="flex flex-col gap-1">
                                <Typography variant="body2">
                                    [{currentZone.name}]
                                    <span style={{ fontWeight: 'bold', marginLeft: '4px' }}>
                                        {(infoSeat.seat as Seat)?.seatNumber}
                                    </span>
                                </Typography>
                                <Typography variant="body2" sx={{ color: '#ff6b6b', fontWeight: 'bold' }}>
                                    Ghế đã được đặt
                                </Typography>
                            </div>
                        ) : (
                            <>
                                <div className="flex justify-between items-start gap-4">
                                    <Typography variant="body2">
                                        [{currentZone.name}]
                                        <span style={{ fontWeight: 'bold' }}>
                                            {(infoSeat.seat as Seat)?.seatNumber}
                                        </span>
                                    </Typography>
                                    <Typography variant="body2" fontWeight="bold" className="text-dark-pink">
                                        {currentZone.price?.toLocaleString("vi-VN")} VND
                                    </Typography>
                                </div>
                                {(currentZone as any).benefits && (
                                    <Typography variant="caption" sx={{ color: '#d1d5db', fontSize: '0.75rem', lineHeight: 1.4 }}>
                                        <span style={{ fontWeight: 600 }} className="pt-1 mt-1">Quyền lợi:</span> {(currentZone as any).benefits}
                                    </Typography>
                                )}
                            </>
                        )}
                    </Paper>
                </Box>
            )}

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
                    {sceneConfig.scene.fog && (
                        <fog attach="fog" args={[
                            sceneConfig.scene.fog.color,
                            sceneConfig.scene.fog.near,
                            sceneConfig.scene.fog.far
                        ]} />
                    )}
                    <Environment preset={sceneConfig.scene.environment as any || "city"} />
                    <DynamicLights lights={sceneConfig.lights} />
                    <DynamicGeometry geometry={sceneConfig.geometry} />

                    {/* Render các ghế */}
                    <group>
                        {eventSeats.map((es) => {
                            const seat = es.seat as Seat;
                            if (!seat || !seat.position) return null;

                            const isSelected = selectedEventSeatIds.has(es._id);
                            const seatZone = zones.find(z => z.seats.includes(seat._id));

                            const handleSelect = (item: EventSeat) => {
                                onSelectEventSeat(item);
                                setCameraTarget(new THREE.Vector3(seat.position.x, seat.position.y, seat.position.z));
                            };

                            return (
                                <SeatMesh
                                    key={es._id}
                                    eventSeat={es}
                                    zone={seatZone}
                                    isBooked={es.isBooked}
                                    isSelected={isSelected}
                                    onSelect={handleSelect}
                                    onShowInfo={onShowInfo}
                                />
                            );
                        })}
                    </group>

                    <EffectComposer>
                        <Bloom
                            intensity={0.5}
                            luminanceThreshold={0.7}
                            luminanceSmoothing={0.025}
                        />
                    </EffectComposer>

                    <CameraController
                        targetPosition={cameraTarget}
                        controlsRef={controlsRef}
                        onMoveEnd={handleCameraMoveEnd}
                    />

                    <OrbitControls
                        ref={controlsRef}
                        enablePan={true}
                        enableZoom={true}
                        enableRotate={true}
                        minDistance={5}
                        maxDistance={100}
                        target={[0, 0, 0]}
                    />
                </Suspense>
            </Canvas>
        </Box>
    );
}