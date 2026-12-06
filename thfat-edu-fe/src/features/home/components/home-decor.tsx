/**
 * Họa tiết trang trí trang chủ (phân tử, vầng sáng, sóng). Thuần SVG/CSS, tĩnh, `aria-hidden`. Màu
 * lấy từ token; độ đậm nhạt điều chỉnh bằng `className` ở nơi dùng.
 */

type TDecorProps = {
  className?: string;
};

/** Phân tử vòng sáu cạnh dạng nét mảnh, cùng kiểu với họa tiết ở footer. */
function HexMolecule({ className = "" }: TDecorProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      className={`pointer-events-none ${className}`}
    >
      <polygon points="50,12 82,30 82,68 50,86 18,68 18,30" />
      <line x1="50" y1="12" x2="50" y2="35" strokeDasharray="3 3" />
      <circle cx="50" cy="12" r="3.5" fill="currentColor" />
      <circle cx="82" cy="30" r="3.5" fill="currentColor" />
      <circle cx="82" cy="68" r="3.5" fill="currentColor" />
      <circle cx="50" cy="86" r="3.5" fill="currentColor" />
      <circle cx="18" cy="68" r="3.5" fill="currentColor" />
      <circle cx="18" cy="30" r="3.5" fill="currentColor" />
    </svg>
  );
}

/** Phân tử ba nguyên tử nối nhau. */
function TriMolecule({ className = "" }: TDecorProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={`pointer-events-none ${className}`}
    >
      <line x1="22" y1="70" x2="50" y2="32" />
      <line x1="50" y1="32" x2="80" y2="62" />
      <circle cx="22" cy="70" r="7" fill="currentColor" />
      <circle cx="50" cy="32" r="10" fill="currentColor" />
      <circle cx="80" cy="62" r="6" fill="currentColor" />
    </svg>
  );
}

/**
 * Nền hero: vầng sáng mờ, chấm bokeh, họa tiết phân tử và sóng chuyển xuống thân trang. Đặt làm
 * phần tử con đầu tiên của section `relative overflow-hidden`; nội dung theo sau dùng `relative`
 * KHÔNG kèm z-index, để `mix-blend-multiply` của hình hero vẫn thấy nền phía sau.
 */
export function HeroBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="bg-primary-200/70 absolute -top-32 -left-24 size-[34rem] rounded-full blur-3xl" />
      <div className="bg-primary-300/30 absolute -top-24 right-[-8rem] size-[38rem] rounded-full blur-3xl" />
      <div className="absolute top-1/2 -left-32 size-96 rounded-full bg-cyan-200/25 blur-3xl" />

      {/* Dải sóng kính nhiều lớp: lớp sau nhạt, lớp trước đậm dần về góc phải, có vệt sáng viền. */}
      <svg
        viewBox="0 0 1440 600"
        preserveAspectRatio="none"
        fill="none"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="hero-wave-a" x1="1" y1="0" x2="0.35" y2="1">
            <stop offset="0" stopColor="var(--primary-600)" stopOpacity="0.9" />
            <stop offset="0.55" stopColor="var(--primary-400)" stopOpacity="0.6" />
            <stop offset="1" stopColor="var(--primary-200)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="hero-wave-b" x1="1" y1="0" x2="0.2" y2="1">
            <stop offset="0" stopColor="var(--primary-300)" stopOpacity="0.55" />
            <stop offset="0.6" stopColor="white" stopOpacity="0.55" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="hero-wave-c" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="white" stopOpacity="0" />
            <stop offset="0.7" stopColor="white" stopOpacity="0.9" />
            <stop offset="1" stopColor="var(--primary-200)" stopOpacity="0.5" />
          </linearGradient>
        </defs>
        <path
          d="M620,600 C760,440 900,470 1030,330 C1160,190 1300,170 1440,20 L1440,600 Z"
          fill="url(#hero-wave-a)"
        />
        <path
          d="M360,600 C560,470 760,520 960,380 C1140,225 1290,200 1440,90 L1440,600 Z"
          fill="url(#hero-wave-b)"
        />
        <path
          d="M200,600 C470,500 700,590 930,450 C1150,320 1300,380 1440,260"
          stroke="url(#hero-wave-c)"
          strokeWidth="3"
        />
      </svg>

      {/* Họa tiết phân tử nét mảnh ở hai mép (theo mockup), thay cho các bong bóng rải rác. */}
      <HexMolecule className="text-primary-300/50 absolute top-[18%] -left-6 hidden size-40 md:block" />
      <TriMolecule className="text-primary-300/50 absolute bottom-[24%] left-[3%] hidden size-24 lg:block" />
      <HexMolecule className="text-primary-200/70 absolute right-[2%] bottom-[20%] hidden size-28 lg:block" />
      <GlassBubble className="top-28 left-[46%] hidden size-5 lg:block" />
      <GlassBubble className="right-[10%] bottom-[34%] hidden size-4 lg:block" />

      <WaveEdge className="fill-background absolute inset-x-0 bottom-0 h-12 w-full md:h-20" />
    </div>
  );
}

/** Bong bóng kính: gradient xuyên tâm có điểm sáng, giống các cầu phân tử trong ảnh hero. */
export function GlassBubble({ className = "" }: TDecorProps) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute rounded-full ring-1 ring-white/70 ${className}`}
      style={{
        background:
          "radial-gradient(circle at 30% 28%, oklch(1 0 0 / 0.95) 0%, var(--primary-200) 38%, var(--primary-400) 100%)",
      }}
    />
  );
}

/** Mép cong giữa hai khối; tô bằng màu khối kế bên qua `className` (ví dụ `fill-background`). */
function WaveEdge({ className = "" }: TDecorProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 80"
      preserveAspectRatio="none"
      className={`pointer-events-none ${className}`}
    >
      <path d="M0,50 C220,86 440,6 700,34 C960,62 1180,14 1440,48 L1440,80 L0,80 Z" />
    </svg>
  );
}

/** Các đường sóng mảnh chảy ngang cho panel xanh đậm; độ đậm chỉnh qua `className` (màu chữ). */
export function FlowingLines({ className = "" }: TDecorProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 300"
      preserveAspectRatio="none"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={`pointer-events-none ${className}`}
    >
      <path d="M0,220 C220,120 420,300 640,200 C860,100 1020,240 1200,140" />
      <path d="M0,250 C240,160 440,320 660,230 C880,140 1040,270 1200,180" />
      <path d="M0,280 C260,200 460,340 680,260 C900,180 1060,300 1200,220" />
    </svg>
  );
}
