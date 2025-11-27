interface GenerateConfig {
  prefix?: string;
  stageId: string;
  startPosition: { x: number; y: number; z: number };
  rows: number;
  cols: number;
  spacingX: number;
  spacingZ: number;
  rowGap?: number;
}

export const generateGridSeats = (config: GenerateConfig) => {
  const seats = [];
  const seatPrefix = config.prefix ? config.prefix.toUpperCase() : "S";

  let count = 1;

  for (let r = 0; r < config.rows; r++) {
    for (let c = 0; c < config.cols; c++) {
      // Tính toán vị trí
      // X tăng dần theo cột, Z tăng dần theo hàng
      const x = config.startPosition.x + c * config.spacingX;
      const z = config.startPosition.z + r * config.spacingZ;
      const y = config.startPosition.y;

      // Logic né sân khấu: (Giữ nguyên logic cũ của bạn)
      // const distanceFromCenter = Math.sqrt(x * x + z * z);
      // if (distanceFromCenter < 5) continue; // Né bán kính 5m quanh tâm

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
