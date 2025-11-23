// utils/seatGenerator.ts
import { Seat } from "@/types/Seat";

interface GenerateConfig {
  // Bỏ zoneName, zoneId
  prefix?: string; // Thêm prefix (VD: "A", "VIP")
  stageId: string;
  startPosition: { x: number; y: number; z: number }; // Điểm bắt đầu (góc trái trên)
  rows: number; // Số hàng
  cols: number; // Số ghế mỗi hàng
  spacingX: number; // Khoảng cách ngang (ví dụ 1m)
  spacingZ: number; // Khoảng cách dọc (ví dụ 1.2m)
  rowGap?: number; // Khoảng cách giữa các hàng (lối đi)
}

export const generateGridSeats = (config: GenerateConfig) => {
  const seats = [];

  // Sử dụng prefix người dùng nhập, nếu không có thì mặc định là "S"
  const seatPrefix = config.prefix ? config.prefix.toUpperCase() : "S";

  let count = 1;

  for (let r = 0; r < config.rows; r++) {
    for (let c = 0; c < config.cols; c++) {
      // Tính toán vị trí
      // X tăng dần theo cột, Z tăng dần theo hàng (hoặc giảm tùy trục 3D của bạn)
      const x = config.startPosition.x + c * config.spacingX;
      const z = config.startPosition.z + r * config.spacingZ;
      const y = config.startPosition.y;

      // Logic né sân khấu: (Giữ nguyên logic cũ của bạn)
      const distanceFromCenter = Math.sqrt(x * x + z * z);
      if (distanceFromCenter < 5) continue; // Né bán kính 5m quanh tâm

      seats.push({
        seatNumber: `${seatPrefix}-${String(count).padStart(3, "0")}`, // VD: A-001
        position: { x, y, z },
        stage: config.stageId,
      });
      count++;
    }
  }
  return seats;
};
