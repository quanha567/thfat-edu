import { IndependencePalace } from "../art/independence-palace";
import { Tank } from "../art/tank";
import { FooterGround } from "./footer-ground";

/** Dải ruy băng đỏ vàng, Dinh Độc Lập và xe tăng. */
export function ReunificationFooter() {
  return (
    <>
      <div className="bg-holiday-gold absolute inset-x-0 top-0 h-1.5" />
      <div className="bg-tet-red absolute inset-x-0 top-1.5 h-1.5" />
      <div className="bg-holiday-gold absolute inset-x-0 top-3 h-0.5" />
      <FooterGround>
        <g transform="translate(720 114) scale(0.6)">
          <IndependencePalace />
        </g>
        <g transform="translate(960 116) scale(0.75)">
          <Tank />
        </g>
        {[380, 1120].map((x) => (
          <text
            key={x}
            x={x}
            y="96"
            textAnchor="middle"
            fontSize="34"
            fontWeight="900"
            className="fill-holiday-gold"
          >
            30 · 4
          </text>
        ))}
        <path d="M0 114 H1440 V120 H0 Z" className="fill-tet-red-deep" />
      </FooterGround>
    </>
  );
}
