import { GoogleGenerativeAI } from "@google/generative-ai";

// 1. Cấu hình API Key
const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "YOUR_API_KEY_HERE";
const genAI = new GoogleGenerativeAI(API_KEY);
const DEFAULT_STAGE_JSON = {
  scene: {
    environment: "night",
    fog: { color: "#050505", near: 15, far: 180 },
  },
  lights: [
    { type: "ambient", intensity: 0.2 },
    {
      type: "directional",
      position: [0, 20, 0],
      intensity: 0.5,
      castShadow: true,
    },
    {
      type: "spot",
      position: [0, 10, 25],
      color: "#ffffff",
      intensity: 1.5,
      target: [0, 0, 0],
    },
  ],
  geometry: [
    {
      id: "floor",
      type: "plane",
      rotation: [-1.5708, 0, 0],
      position: [0, 0, 0],
      scale: [100, 100, 1],
      receiveShadow: true,
      material: { color: "#111111", metalness: 0.2, roughness: 0.8 },
    },
    {
      id: "mainStagePlatform",
      type: "box",
      position: [0, 1, -10],
      scale: [40, 2, 12],
      castShadow: true,
      material: { color: "#222222" },
    },
    {
      id: "screenMain",
      type: "plane",
      position: [0, 7, -15.5],
      scale: [40, 12, 1],
      material: {
        color: "#ffffff",
        emissive: "#ffffff",
      },
    },
  ],
};

// 3. Helper chuyển File sang Base64
const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(",")[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const generateStageJsonFromImage = async (
  imageFile: File | null
): Promise<string> => {
  // CASE A: Không có ảnh
  if (!imageFile) {
    return JSON.stringify(DEFAULT_STAGE_JSON, null, 2);
  }

  // CASE B: Có ảnh -> Gọi Gemini
  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-flash-latest",
      generationConfig: { responseMimeType: "application/json" },
    });
    const prompt = `
  You are a Lead 3D Technical Artist.
  Analyze the **Top-Down 2D Map** and generate a JSON 3D Scene.

  **--- 1. SCALE & DIMENSIONS (WIDE STAGE RULE) ---**
  - **Width (Scale X):** Stages are typically WIDE.
    - MainStage Scale X should be large (e.g., **30 to 60**).
    - Side Screens should extend far to Left/Right (e.g., Position X: -35 and +35).
  - **Height (Scale Y):** - Stage Platform: 2 (Position Y: 1).
    - Screens: Tall (e.g., Scale Y: 10-14).

  **--- 2. ZERO GAP & THIN SCREEN PROTOCOL ---**
  *Objects must touch physically. No air gaps.*

  **A. SCREEN DIMENSIONS & POSITION (MANDATORY TALL SCREEN):**
  - **Type:** Use "**box**" with very thin depth OR "**plane**".
  - **Height:** **Scale Y = 12 to 15** (CRITICAL: The screen is a WALL, not a floor. It must be very tall).
  - **Thickness:** **Scale Z = 0.1** (If using box).
  - **Positioning:** - Calculate the **Back Edge** of MainStage (Z_Center - Depth/2).
    - Place Screen Z at exactly that Back Edge.
    - *Example:* MainStage Z=-10, Scale Z=10 -> Back Edge is -15. Screen Z = -15.05.

  **B. SUB-STAGE CONNECTION:**
  - Calculate the **Front Edge** of MainStage (Z_Center + Depth/2).
  - If adding a "Triangle" (Rotated Diamond), place its **Center Z** at the Front Edge.

  **OUTPUT JSON SCHEMA:**
  Return ONLY raw JSON.

  {
    "scene": { "environment": "night", "fog": { "color": "#050505", "near": 15, "far": 180 } },
    "lights": [
       { "type": "ambient", "intensity": 0.2 },
       { "type": "directional", "position": [0, 20, 0], "intensity": 0.5, "castShadow": true },
       { "type": "spot", "position": [-20, 15, 5], "color": "#ff00ff", "intensity": 2.5, "target": [0,0,-15] },
       { "type": "spot", "position": [20, 15, 5], "color": "#00ffff", "intensity": 2.5, "target": [0,0,-15] }
    ],
    "geometry": [
      {
        "id": "floor", "type": "plane", "rotation": [-1.5708, 0, 0], "position": [0, 0, 0], "scale": [100, 100, 1],
        "receiveShadow": true, "material": { "color": "#111111", "metalness": 0.2, "roughness": 0.8 }
      },
      // GEMINI INSTRUCTION:
      // 1. Generate "mainStagePlatform" (Grey) - Make it WIDE (Scale X ~40).
      // 2. Generate "screenMain" (Cyan) - Make it TALL (Scale Y ~12), THIN (Scale Z 0.1) and TOUCHING the back of MainStage.
      // 3. Generate SubStages.
    ]
  }
`;

    const imagePart = await fileToGenerativePart(imageFile as File);

    // LOGIC RETRY (Giữ nguyên để tránh lỗi 429)
    let retries = 3;
    while (retries > 0) {
      try {
        const result = await model.generateContent([prompt, imagePart as any]);
        const response = await result.response;
        let text = response.text();

        // Clean Markdown (Vẫn giữ để an toàn tuyệt đối)
        text = text
          .replace(/```json/g, "")
          .replace(/```/g, "")
          .trim();

        // Kiểm tra xem JSON có hợp lệ không
        JSON.parse(text);

        return text;
      } catch (error: any) {
        if (
          error.message?.includes("429") ||
          error.status === 429 ||
          error.status === 503
        ) {
          console.warn(`Gemini busy. Retrying... (${retries} left)`);
          await wait(5000);
          retries--;
        } else {
          console.error("Gemini Error:", error);
          // Nếu lỗi cú pháp JSON, trả về mặc định luôn thay vì retry
          return JSON.stringify(DEFAULT_STAGE_JSON, null, 2);
        }
      }
    }

    return JSON.stringify(DEFAULT_STAGE_JSON, null, 2);
  } catch (error) {
    console.error("Gemini Critical Error:", error);
    return JSON.stringify(DEFAULT_STAGE_JSON, null, 2);
  }
};
