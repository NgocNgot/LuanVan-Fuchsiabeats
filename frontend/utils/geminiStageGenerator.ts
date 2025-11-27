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

// 4. Hàm chính
export const generateStageJsonFromImage = async (
  imageFile: File | null
): Promise<string> => {
  // CASE A: Không có ảnh
  if (!imageFile) {
    return JSON.stringify(DEFAULT_STAGE_JSON, null, 2);
  }

  // CASE B: Có ảnh -> Gọi Gemini
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `
  You are a Lead 3D Technical Artist.
  Analyze the **Top-Down 2D Map** and generate a JSON 3D Scene.

  **--- 1. SCALE & DIMENSIONS (WIDE STAGE RULE) ---**
  - **Width (Scale X):** Stages are typically WIDE.
    - MainStage Scale X should be large (e.g., **30 to 60**).
    - Side Screens should extend far to Left/Right (e.g., Position X: -35 and +35).
  - **Height (Scale Y):** - Stage Platform: 2 (Position Y: 1).
    - Screens: Tall (e.g., Scale Y: 10-14).

  **--- 2. SHAPE LOGIC: "TRIANGLE IS HALF A DIAMOND" ---**
  *How to make a Triangle Tip connected to the stage:*
  - **Step A:** Create a square "**box**".
  - **Step B:** Rotate Y = **0.7853** (45 degrees). It is now a Diamond.
  - **Step C (Overlapping):** Position the CENTER of this Diamond EXACTLY on the edge of the Main Stage.
    - *Result:* Half the diamond is hidden inside the Main Stage, the other half sticks out as a perfect Triangle.

  **--- 3. ZERO GAP & THIN SCREEN PROTOCOL ---**
  *Objects must touch physically. No air gaps.*

  **A. SCREEN THICKNESS & POSITION:**
  - **Type:** Use "**box**" with very thin depth OR "**plane**".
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
      // 2. Generate "screenMain" (Cyan) - Make it THIN (Scale Z 0.1) and TOUCHING the back of MainStage.
      // 3. Generate SubStages. If shape is Triangle/Diamond -> Use Box, Rot Y=0.785, Overlap it.
    ]
  }
`;

    const imagePart = await fileToGenerativePart(imageFile as File);

    const result = await model.generateContent([prompt, imagePart as any]);
    const response = await result.response;
    let text = response.text();

    // Clean Markdown
    text = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    // Validate
    JSON.parse(text);

    return text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return JSON.stringify(DEFAULT_STAGE_JSON, null, 2);
  }
};

// import { GoogleGenerativeAI } from "@google/generative-ai";

// const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "YOUR_API_KEY_HERE";
// const genAI = new GoogleGenerativeAI(API_KEY);

// const DEFAULT_STAGE_JSON = {
//   scene: {
//     environment: "night",
//     fog: { color: "#050505", near: 15, far: 180 },
//   },
//   lights: [
//     { type: "ambient", intensity: 0.2 },
//     {
//       type: "directional",
//       position: [0, 20, 0],
//       intensity: 0.5,
//       castShadow: true,
//     },
//     {
//       type: "spot",
//       position: [0, 10, 25],
//       color: "#ffffff",
//       intensity: 1.5,
//       target: [0, 0, 0],
//     },
//   ],
//   geometry: [
//     {
//       id: "floor",
//       type: "plane",
//       rotation: [-1.5708, 0, 0],
//       position: [0, 0, 0],
//       scale: [100, 100, 1],
//       receiveShadow: true,
//       material: { color: "#111111", metalness: 0.2, roughness: 0.8 },
//     },
//     {
//       id: "mainStagePlatform",
//       type: "box",
//       position: [0, 1, -10],
//       scale: [40, 2, 12],
//       castShadow: true,
//       material: { color: "#222222" },
//     },
//     {
//       id: "screenMain",
//       type: "plane",
//       position: [0, 7, -15.5],
//       scale: [40, 12, 1],
//       material: {
//         color: "#ffffff",
//         emissive: "#ffffff",
//       },
//     },
//   ],
// };

// // 3. Helper chuyển File sang Base64
// const fileToGenerativePart = async (file: File) => {
//   const base64EncodedDataPromise = new Promise((resolve) => {
//     const reader = new FileReader();
//     reader.onloadend = () => resolve((reader.result as string).split(",")[1]);
//     reader.readAsDataURL(file);
//   });
//   return {
//     inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
//   };
// };

// export const generateStageJsonFromImage = async (
//   imageFile: File | null
// ): Promise<string> => {
//   if (!imageFile) {
//     return JSON.stringify(DEFAULT_STAGE_JSON, null, 2);
//   }

//   try {
//     const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

//     const prompt = `
//       You are a Lead 3D Technical Artist.
//       Analyze the **Top-Down 2D Map** and generate a JSON 3D Scene.

//       **--- 1. VISUAL ANALYSIS & STRATEGY SELECTION ---**
//       *First, determine the structure of the stage from the image:*

//       **SCENARIO A: THE "TRIANGLE TIP" (Pointy Shape)**
//       - **Visual:** A main stage with a sharp triangular extension.
//       - **Technique:** Use the **"Half-Diamond" Rule**.
//       - **Logic:** Create a Square Box, Rotate Y = 0.785 (45 deg).
//       - **Positioning:** Place the **CENTER** of this Diamond EXACTLY on the Front Edge of the Main Stage. (Overlap = 50%).

//       **SCENARIO B: THE "T-SHAPE" / "HAMMER" (Connected Parts)**
//       - **Visual:** Main Stage -> Narrow Connector (Neck) -> Wide SubStage (Body).
//       - **Technique:** Use **"Chain-Linking" Math**.
//       - **Logic:** Objects are placed sequentially.
//       - **Positioning:** - Neck Z = (Main Front Edge) + (Neck Length / 2).
//         - Body Z = (Neck Front Edge) + (Body Length / 2).
//       - **Proportions:** Neck is NARROW (~20% width). Body is WIDE (~60% width).

//       **--- 2. GENERAL DIMENSION RULES (ALWAYS APPLY) ---**
//       - **Wide Stage:** MainStage Scale X should be large (e.g., **30 to 60**).
//       - **Thin Screen:** ScreenMain Scale Z = **0.1**.
//       - **Tall Screen:** ScreenMain Scale Y = **10 to 14**.
//       - **Platform Height:** All Stages Scale Y = 2 (Position Y = 1).

//       **--- 3. ZERO GAP MATH PROTOCOL (CALCULATION) ---**
//       *Use this logic to calculate coordinates. Do not guess.*

//       **Anchor:** MainStage at Z = -10, Depth = 10.
//       -> **Back Edge** = -15.
//       -> **Front Edge** = -5.

//       **A. Screen Position (Background):**
//       - Must touch Back Edge.
//       - Screen Z = -15.05.

//       **B. Sub-Stage Position (Foreground):**
//       - *IF TRIANGLE:* Center Z = **-5** (Matches Front Edge exactly for overlap).
//       - *IF RECTANGLE/CONNECTOR:* Center Z = -5 + (Length / 2).
//         - Example: Connector Length 8 -> Center Z = -5 + 4 = **-1**.

//       **OUTPUT JSON SCHEMA:**
//       Return ONLY raw JSON.

//       {
//         "scene": { "environment": "night", "fog": { "color": "#050505", "near": 15, "far": 180 } },
//         "lights": [
//            { "type": "ambient", "intensity": 0.2 },
//            { "type": "directional", "position": [0, 20, 0], "intensity": 0.5, "castShadow": true },
//            { "type": "spot", "position": [0, 15, 10], "color": "#ff00ff", "intensity": 2.5, "target": [0,0,0] }
//         ],
//         "geometry": [
//           {
//             "id": "floor", "type": "plane", "rotation": [-1.5708, 0, 0], "position": [0, 0, 0], "scale": [100, 100, 1],
//             "receiveShadow": true, "material": { "color": "#111111", "metalness": 0.2, "roughness": 0.8 }
//           },
//           // GEMINI INSTRUCTIONS:
//           // 1. Generate "mainStagePlatform" (Wide Box).
//           // 2. Generate "screenMain" (Thin Box, Z = Back Edge).
//           // 3. Analyze SubStages:
//           //    - If pointy -> Generate "triangleTip" (Box, Rot 45deg, Z = Front Edge).
//           //    - If path -> Generate "connector" + "subPlatform" (Chain-linked Z positions).
//         ]
//       }
//     `;

//     const imagePart = await fileToGenerativePart(imageFile as File);

//     const result = await model.generateContent([prompt, imagePart as any]);
//     const response = await result.response;
//     let text = response.text();

//     text = text
//       .replace(/```json/g, "")
//       .replace(/```/g, "")
//       .trim();

//     JSON.parse(text);

//     return text;
//   } catch (error) {
//     console.error("Gemini Error:", error);
//     return JSON.stringify(DEFAULT_STAGE_JSON, null, 2);
//   }
// };
