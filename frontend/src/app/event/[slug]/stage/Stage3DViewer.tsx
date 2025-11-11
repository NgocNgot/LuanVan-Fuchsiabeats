"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Seat } from "@/types/Seat";
import { EventSeat } from "@/types/EventSeat";

interface Stage3DViewerProps {
    modelUrl: string;
    seats: Seat[];
    eventSeats?: EventSeat[];
    onSeatSelect?: (seat: Seat) => void;
}

const Stage3DViewer: React.FC<Stage3DViewerProps> = ({
    modelUrl,
    seats,
    eventSeats = [],
    onSeatSelect,
}) => {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const [selectedSeat, setSelectedSeat] = useState<string | null>(null);
    const [hoveredSeat, setHoveredSeat] = useState<string | null>(null);

    useEffect(() => {
        if (!mountRef.current) return;

        // --- Scene setup ---
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0xf5f5f5);

        const camera = new THREE.PerspectiveCamera(
            60,
            mountRef.current.clientWidth / mountRef.current.clientHeight,
            0.1,
            1000
        );
        camera.position.set(0, 15, 25); // 👈 chỉnh góc camera hợp lý hơn
        camera.lookAt(0, 0, 0);

        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(
            mountRef.current.clientWidth,
            mountRef.current.clientHeight
        );
        mountRef.current.appendChild(renderer.domElement);

        // --- Lights ---
        scene.add(new THREE.AmbientLight(0xffffff, 0.8));
        const dirLight = new THREE.DirectionalLight(0xffffff, 1);
        dirLight.position.set(20, 50, 10);
        scene.add(dirLight);

        // --- Controls ---
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.1;
        controls.rotateSpeed = 0.5;
        controls.zoomSpeed = 0.7;

        // --- Sân khấu (nền phía trước) ---
        const stageGeometry = new THREE.BoxGeometry(20, 1, 4);
        const stageMaterial = new THREE.MeshStandardMaterial({
            color: 0x888888,
            metalness: 0.2,
            roughness: 0.8,
        });
        const stageMesh = new THREE.Mesh(stageGeometry, stageMaterial);
        stageMesh.position.set(0, -0.5, 0);
        scene.add(stageMesh);

        // --- Mặt sàn tổng thể ---
        const floorGeometry = new THREE.PlaneGeometry(60, 60);
        const floorMaterial = new THREE.MeshStandardMaterial({
            color: 0xdddddd,
            side: THREE.DoubleSide,
        });
        const floorMesh = new THREE.Mesh(floorGeometry, floorMaterial);
        floorMesh.rotation.x = -Math.PI / 2;
        scene.add(floorMesh);

        // --- Group chứa ghế ---
        const seatGroup = new THREE.Group();
        scene.add(seatGroup);

        // --- Load stage.json ---
        fetch(modelUrl)
            .then((res) => res.json())
            .then((data) => {
                if (!Array.isArray(data)) {
                    console.error("stage.json không hợp lệ!");
                    return;
                }

                const seatGeometry = new THREE.BoxGeometry(1, 1, 1);

                data.forEach((item: any) => {
                    const seatData = seats.find((s) => (s as any)._id === item.seatId);
                    if (!seatData) return;

                    const eventSeat = eventSeats.find((e) => e.seat?._id === item.seatId);
                    const isBooked = !!eventSeat?.isBooked;

                    const color = isBooked ? 0xff6666 : 0x4caf50; // booked đỏ, còn trống xanh
                    const material = new THREE.MeshStandardMaterial({ color });
                    const seatMesh = new THREE.Mesh(seatGeometry, material);

                    seatMesh.position.set(...item.position);
                    seatMesh.userData = { seatId: item.seatId, seat: seatData };

                    seatGroup.add(seatMesh);
                });
            })
            .catch((err) => console.error("Error loading stage.json:", err));

        // --- Raycaster ---
        const raycaster = new THREE.Raycaster();
        const pointer = new THREE.Vector2();

        const handlePointerMove = (event: MouseEvent) => {
            const rect = renderer.domElement.getBoundingClientRect();
            pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
            pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

            raycaster.setFromCamera(pointer, camera);
            const intersects = raycaster.intersectObjects(seatGroup.children);
            if (intersects.length > 0) {
                setHoveredSeat(intersects[0].object.userData.seatId);
                document.body.style.cursor = "pointer";
            } else {
                setHoveredSeat(null);
                document.body.style.cursor = "default";
            }
        };

        const handleClick = (event: MouseEvent) => {
            const rect = renderer.domElement.getBoundingClientRect();
            pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
            pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

            raycaster.setFromCamera(pointer, camera);
            const intersects = raycaster.intersectObjects(seatGroup.children);

            if (intersects.length > 0) {
                const selected = intersects[0].object.userData.seat as Seat;
                setSelectedSeat(selected._id as any);
                onSeatSelect?.(selected);
            }
        };

        renderer.domElement.addEventListener("mousemove", handlePointerMove);
        renderer.domElement.addEventListener("click", handleClick);

        // --- Animation ---
        const animate = () => {
            controls.update();

            seatGroup.children.forEach((mesh: any) => {
                const { seatId } = mesh.userData;
                const eventSeat = eventSeats.find((e) => e.seat?._id === seatId);
                const isBooked = !!eventSeat?.isBooked;

                if (isBooked) mesh.material.color.set(0xff6666);
                else if (seatId === selectedSeat) mesh.material.color.set(0x2196f3);
                else if (seatId === hoveredSeat) mesh.material.color.set(0xffc107);
                else mesh.material.color.set(0x4caf50);
            });

            renderer.render(scene, camera);
            requestAnimationFrame(animate);
        };
        animate();

        // --- Resize handler ---
        const handleResize = () => {
            if (!mountRef.current) return;
            camera.aspect =
                mountRef.current.clientWidth / mountRef.current.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(
                mountRef.current.clientWidth,
                mountRef.current.clientHeight
            );
        };
        window.addEventListener("resize", handleResize);

        // --- Cleanup ---
        return () => {
            window.removeEventListener("resize", handleResize);
            renderer.domElement.removeEventListener("mousemove", handlePointerMove);
            renderer.domElement.removeEventListener("click", handleClick);
            mountRef.current?.removeChild(renderer.domElement);
            renderer.dispose();
            scene.clear();
        };
    }, [modelUrl, seats, eventSeats, selectedSeat, hoveredSeat, onSeatSelect]);

    return (
        <div
            ref={mountRef}
            style={{
                width: "100%",
                height: "600px",
                borderRadius: "10px",
                overflow: "hidden",
                border: "1px solid #ddd",
            }}
        />
    );
};

export default Stage3DViewer;
