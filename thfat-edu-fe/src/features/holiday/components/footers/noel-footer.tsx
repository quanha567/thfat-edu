import { Pine } from "../art/pine";
import { FooterGround } from "./footer-ground";

const PINES = [30, 90, 150, 330, 1080, 1270, 1340, 1410].map((x, index) => ({
  x,
  size: index % 3 === 0 ? 0.62 : 0.42,
}));

/** Mái tuyết rủ phía trên, rừng thông trên đồi tuyết phía dưới. */
export function NoelFooter() {
  return (
    <>
      <div className="from-holiday-night-deep to-holiday-night absolute inset-0 bg-gradient-to-b" />
      <svg
        viewBox="0 0 1440 40"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-0 h-7 w-full"
      >
        <path
          d="M0 0 H1440 V14 Q 1400 34 1360 14 Q 1310 4 1270 20 Q 1230 40 1190 16 Q 1120 2 1060 18 Q 1020 32 980 14 Q 900 4 840 22 Q 800 40 760 16 Q 690 2 620 16 Q 580 34 540 14 Q 470 4 410 20 Q 370 38 330 14 Q 260 2 200 18 Q 160 34 120 14 Q 60 4 0 22 Z"
          className="fill-holiday-cream"
        />
      </svg>
      <FooterGround>
        <path
          d="M0 100 Q 260 76 520 98 T 1040 96 T 1440 90 V 120 H 0 Z"
          className="fill-holiday-cream"
        />
        {PINES.map((pine) => (
          <g key={pine.x} transform={`translate(${pine.x} 98) scale(${pine.size})`}>
            <Pine />
          </g>
        ))}
      </FooterGround>
    </>
  );
}
