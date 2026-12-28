import { TeachersAccent } from "../art/teachers-art";

/** Mép bảng phấn: khung gỗ phía trên, chữ phấn mờ, sách và táo ở góc. */
export function TeachersFooter() {
  return (
    <>
      <div className="bg-holiday-branch border-gold-500 absolute inset-x-0 top-0 h-4 border-b-4" />
      <div className="border-holiday-cream/30 absolute inset-x-3 top-7 bottom-3 rounded-lg border-2 border-dashed" />
      <svg
        viewBox="0 0 1440 80"
        preserveAspectRatio="xMidYMax slice"
        className="text-holiday-cream absolute inset-x-0 bottom-3 h-16 w-full opacity-25"
      >
        <g fill="currentColor" fontSize="24">
          <text x="300" y="66">
            CaCO₃ → CaO + CO₂
          </text>
          <text x="660" y="60">
            Tri ân thầy cô ♥
          </text>
          <text x="940" y="68">
            NaOH + HCl → NaCl + H₂O
          </text>
        </g>
      </svg>
      <TeachersAccent className="absolute right-4 bottom-3 hidden w-20 md:block" />
    </>
  );
}
