import { FlagPole } from "../art/flag";
import { Lotus } from "../art/lotus";
import { Mausoleum } from "../art/mausoleum";
import { FooterGround } from "./footer-ground";

const LOTUSES = [
  { x: 80, size: 0.7 },
  { x: 190, size: 0.45 },
  { x: 1250, size: 0.5 },
  { x: 1370, size: 0.75 },
];

/** Lăng Bác, hàng cờ và hoa sen. */
export function NationalDayFooter() {
  return (
    <>
      <svg
        viewBox="0 0 1440 24"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-0 h-6 w-full"
      >
        <path d="M0 0 H1440 V10 Q 1080 28 720 10 T 0 10 Z" className="fill-tet-red" />
        <path
          d="M0 10 Q 360 -8 720 10 T 1440 10"
          className="stroke-holiday-gold"
          fill="none"
          strokeWidth="3"
        />
      </svg>
      <FooterGround>
        <g transform="translate(720 114) scale(0.65)">
          <Mausoleum />
        </g>
        {[500, 545, 895, 940].map((x) => (
          <g key={x} transform={`translate(${x} 114)`}>
            <FlagPole height={70} />
          </g>
        ))}
        {[340, 1100].map((x) => (
          <text
            key={x}
            x={x}
            y="96"
            textAnchor="middle"
            fontSize="34"
            fontWeight="900"
            className="fill-holiday-gold"
          >
            2 · 9
          </text>
        ))}
        <path d="M0 112 H1440 V120 H0 Z" className="fill-tet-red-deep" />
        {LOTUSES.map((lotus) => (
          <g key={lotus.x} transform={`translate(${lotus.x} 106) scale(${lotus.size})`}>
            <Lotus />
          </g>
        ))}
      </FooterGround>
    </>
  );
}
