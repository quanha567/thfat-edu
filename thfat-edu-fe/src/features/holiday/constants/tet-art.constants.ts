/**
 * Toạ độ trong viewBox 260 × 200 của cành hoa Tết. `tilt` < 1 ép dẹt bông hoa để nhìn nghiêng,
 * `turn` xoay bông, nhờ vậy các bông không giống hệt nhau.
 */
export const TET_BLOSSOMS = [
  { x: 22, y: 30, size: 1.05, turn: 12, tilt: 0.85, color: "yellow" },
  { x: 50, y: 18, size: 0.8, turn: 48, tilt: 1, color: "yellow" },
  { x: 46, y: 46, size: 1.3, turn: -20, tilt: 0.92, color: "yellow" },
  { x: 100, y: 34, size: 0.9, turn: 30, tilt: 0.75, color: "yellow" },
  { x: 128, y: 24, size: 1.1, turn: 5, tilt: 0.95, color: "yellow" },
  { x: 156, y: 40, size: 0.7, turn: 60, tilt: 0.8, color: "yellow" },
  { x: 96, y: 78, size: 1.45, turn: 18, tilt: 0.9, color: "pink" },
  { x: 72, y: 92, size: 0.85, turn: -35, tilt: 0.72, color: "pink" },
  { x: 74, y: 136, size: 1.1, turn: 40, tilt: 0.95, color: "pink" },
  { x: 56, y: 156, size: 0.75, turn: -10, tilt: 0.8, color: "pink" },
  { x: 148, y: 98, size: 1.2, turn: -28, tilt: 0.88, color: "pink" },
  { x: 176, y: 78, size: 0.95, turn: 22, tilt: 0.78, color: "pink" },
  { x: 196, y: 44, size: 0.85, turn: 50, tilt: 0.9, color: "pink" },
  { x: 190, y: 128, size: 1.25, turn: 8, tilt: 0.93, color: "yellow" },
  { x: 222, y: 150, size: 0.9, turn: -42, tilt: 0.76, color: "yellow" },
  { x: 238, y: 176, size: 0.65, turn: 16, tilt: 1, color: "yellow" },
] as const;

export const TET_BUDS = [
  { x: 74, y: 10, angle: -20, color: "yellow" },
  { x: 116, y: 56, angle: 140, color: "yellow" },
  { x: 176, y: 28, angle: 45, color: "yellow" },
  { x: 214, y: 24, angle: 60, color: "pink" },
  { x: 118, y: 108, angle: 160, color: "pink" },
  { x: 46, y: 176, angle: 215, color: "pink" },
  { x: 208, y: 100, angle: 30, color: "pink" },
  { x: 250, y: 190, angle: 130, color: "yellow" },
] as const;

export const TET_LEAVES = [
  { x: 62, y: 36, angle: -70, size: 1 },
  { x: 110, y: 44, angle: 35, size: 0.8 },
  { x: 120, y: 84, angle: -20, size: 1.1 },
  { x: 86, y: 118, angle: 165, size: 0.9 },
  { x: 164, y: 112, angle: 70, size: 1 },
  { x: 204, y: 140, angle: -35, size: 0.85 },
] as const;
