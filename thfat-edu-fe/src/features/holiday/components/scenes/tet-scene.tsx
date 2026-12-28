import { TetBranch, TetEnvelope, TetLantern } from "../art/tet-art";
import { type TSceneVariant } from "./scene.types";

export function TetScene({ variant }: { variant: TSceneVariant }) {
  const isHero = variant === "hero";

  return (
    <>
      <div className="from-tet-red-strong to-tet-red absolute inset-0 bg-gradient-to-b" />
      <div className="bg-gold-400/25 absolute top-1/4 right-1/4 size-96 rounded-full blur-3xl" />
      {isHero && (
        <>
          <TetBranch className="absolute top-16 left-0 w-36 md:w-64" />
          <TetBranch className="absolute top-16 right-0 w-36 -scale-x-100 md:w-64" />
          <TetLantern className="absolute top-14 right-[37%] hidden w-20 lg:block" />
          <TetLantern className="absolute top-10 right-[31%] hidden w-14 lg:block" />
          <TetEnvelope className="absolute right-[6%] bottom-16 hidden w-16 rotate-12 md:block" />
          <TetEnvelope className="absolute right-[11%] bottom-10 hidden w-12 -rotate-6 md:block" />
        </>
      )}
      {!isHero && (
        <>
          <TetBranch className="absolute top-20 right-0 hidden w-40 -scale-x-100 md:block" />
          <TetLantern className="absolute top-14 right-[28%] hidden w-16 md:block" />
          <TetLantern className="absolute top-10 right-[22%] hidden w-12 md:block" />
        </>
      )}
      {variant !== "flat" && (
        <svg
          viewBox="0 0 1440 60"
          preserveAspectRatio="none"
          className="absolute inset-x-0 -bottom-px h-6 w-full md:h-12"
        >
          <path
            d="M0 30 C 240 70 480 0 720 26 S 1200 60 1440 20 V 60 H 0 Z"
            className="fill-background"
          />
          <path
            d="M0 30 C 240 70 480 0 720 26 S 1200 60 1440 20"
            className="stroke-tet-gold"
            fill="none"
            strokeWidth="3"
          />
        </svg>
      )}
    </>
  );
}
