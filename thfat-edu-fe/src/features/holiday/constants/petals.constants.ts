/** Vị trí cố định (không random khi render) để server và client khớp nhau. */
export const PETALS = [
  { left: "4%", delay: 0, duration: 6, tone: 0 },
  { left: "11%", delay: 1.4, duration: 5.2, tone: 1 },
  { left: "19%", delay: 0.6, duration: 6.6, tone: 0 },
  { left: "27%", delay: 2.1, duration: 5.6, tone: 1 },
  { left: "36%", delay: 0.2, duration: 7, tone: 0 },
  { left: "45%", delay: 1.8, duration: 5.4, tone: 0 },
  { left: "54%", delay: 0.9, duration: 6.2, tone: 1 },
  { left: "63%", delay: 2.4, duration: 5.8, tone: 0 },
  { left: "71%", delay: 0.4, duration: 6.8, tone: 1 },
  { left: "79%", delay: 1.6, duration: 5.2, tone: 0 },
  { left: "87%", delay: 0.8, duration: 6.4, tone: 1 },
  { left: "94%", delay: 2, duration: 5.6, tone: 0 },
] as const;
