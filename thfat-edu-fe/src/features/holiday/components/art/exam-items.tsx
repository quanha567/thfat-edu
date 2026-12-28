const ROWS = [0, 1, 2, 3, 4];

const CHOICES = [0, 1, 2, 3];

/** Phiếu trả lời trắc nghiệm đã tô, góc trên trái tại (0, 0), rộng 96. */
export function AnswerSheet() {
  return (
    <g>
      <rect width="96" height="120" rx="5" className="fill-holiday-surface" />
      <rect x="10" y="9" width="76" height="8" rx="2" className="fill-tet-red" />
      {ROWS.map((row) =>
        CHOICES.map((choice) => (
          <circle
            key={`${row}-${choice}`}
            cx={24 + choice * 17}
            cy={34 + row * 18}
            r="5.5"
            strokeWidth="1.5"
            className={`stroke-holiday-dusk-deep ${choice === (row * 3 + 1) % 4 ? "fill-holiday-dusk-deep" : "fill-none"}`}
          />
        )),
      )}
    </g>
  );
}

/** Bút chì nằm ngang, đầu nhọn bên trái tại (0, 0), dài 130. */
export function Pencil() {
  return (
    <g>
      <path d="M0 0 L24 -9 V9 Z" className="fill-holiday-surface-strong" />
      <path d="M0 0 L9 -3.4 V3.4 Z" className="fill-holiday-dusk-deep" />
      <rect x="24" y="-9" width="86" height="18" className="fill-tet-yellow" />
      <rect x="24" y="-3" width="86" height="6" className="fill-gold-500" />
      <rect x="110" y="-9" width="8" height="18" className="fill-holiday-cream" />
      <rect x="118" y="-9" width="14" height="18" rx="4" className="fill-tet-pink" />
    </g>
  );
}

/** Mũ tốt nghiệp, tâm tại (0, 0), rộng 80. */
export function GradCap() {
  return (
    <g>
      <path d="M-22 2 V18 Q0 30 22 18 V2 Z" className="fill-holiday-dusk-deep" />
      <path
        d="M0 -16 L40 0 L0 16 L-40 0 Z"
        className="fill-holiday-dusk-deep stroke-holiday-gold"
        strokeWidth="1.5"
      />
      <path d="M0 0 L30 4 V24" className="stroke-holiday-gold" fill="none" strokeWidth="2.5" />
      <circle cx="30" cy="27" r="4" className="fill-holiday-gold" />
    </g>
  );
}
