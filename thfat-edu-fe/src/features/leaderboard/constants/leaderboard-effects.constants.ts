export type TSparkle = {
  position: string;
  size: string;
  delay: string;
};

export type TConfettiPiece = {
  left: string;
  shape: string;
  color: string;
  duration: string;
  delay: string;
};

export const RANK_EFFECT_TONES: Record<1 | 2 | 3, { rays: string; sparkle: string }> = {
  1: {
    rays: "text-gold-300 h-[240%] w-[240%] opacity-60",
    sparkle: "text-gold-200",
  },
  2: { rays: "text-white h-[200%] w-[200%] opacity-30", sparkle: "text-white" },
  3: {
    rays: "text-gold-500 h-[200%] w-[200%] opacity-40",
    sparkle: "text-gold-300",
  },
};

export const SPARKLES: TSparkle[] = [
  { position: "-top-[10%] -left-[38%]", size: "size-3 sm:size-4", delay: "0s" },
  {
    position: "top-[8%] -right-[42%]",
    size: "size-2.5 sm:size-3",
    delay: "-0.9s",
  },
  {
    position: "top-[62%] -left-[46%]",
    size: "size-2 sm:size-2.5",
    delay: "-1.6s",
  },
  {
    position: "bottom-0 -right-[36%]",
    size: "size-3 sm:size-3.5",
    delay: "-2.1s",
  },
];

export const CONFETTI_PIECES: TConfettiPiece[] = [
  {
    left: "4%",
    shape: "h-3 w-1.5",
    color: "bg-gold-300",
    duration: "7s",
    delay: "-1s",
  },
  {
    left: "11%",
    shape: "size-1.5 rounded-full",
    color: "bg-white",
    duration: "9s",
    delay: "-6s",
  },
  {
    left: "19%",
    shape: "h-2 w-2",
    color: "bg-gold-500",
    duration: "8s",
    delay: "-3s",
  },
  {
    left: "28%",
    shape: "h-3 w-1",
    color: "bg-primary-200",
    duration: "10s",
    delay: "-8s",
  },
  {
    left: "36%",
    shape: "size-1.5 rounded-full",
    color: "bg-gold-200",
    duration: "7.5s",
    delay: "-5s",
  },
  {
    left: "44%",
    shape: "h-2.5 w-1.5",
    color: "bg-white",
    duration: "11s",
    delay: "-2s",
  },
  {
    left: "55%",
    shape: "h-2 w-2",
    color: "bg-gold-300",
    duration: "8.5s",
    delay: "-7s",
  },
  {
    left: "63%",
    shape: "h-3 w-1.5",
    color: "bg-gold-500",
    duration: "9.5s",
    delay: "-4s",
  },
  {
    left: "71%",
    shape: "size-1.5 rounded-full",
    color: "bg-primary-200",
    duration: "7s",
    delay: "-3.5s",
  },
  {
    left: "80%",
    shape: "h-3 w-1",
    color: "bg-gold-200",
    duration: "10.5s",
    delay: "-9s",
  },
  {
    left: "88%",
    shape: "h-2 w-2",
    color: "bg-white",
    duration: "8s",
    delay: "-0.5s",
  },
  {
    left: "95%",
    shape: "h-2.5 w-1.5",
    color: "bg-gold-300",
    duration: "9s",
    delay: "-5.5s",
  },
];
