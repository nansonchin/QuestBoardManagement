// src/components/ui/PaperFilters.tsx
const PAPER_SEEDS = [3, 11, 27] as const;

/**
 * Hidden SVG filters: torn, crumpled paper (paper-0..2) and a worn board edge (wood).
 * Render once in the root layout; CSS references them with `filter: url(#id)`.
 */
export function PaperFilters() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        {PAPER_SEEDS.map((seed, i) => (
          <filter key={seed} id={`paper-${i}`} x="-6%" y="-6%" width="112%" height="112%">
            <feTurbulence type="fractalNoise" baseFrequency=".03 .045" numOctaves={3} seed={seed} result="warp" />
            <feDisplacementMap in="SourceGraphic" in2="warp" scale={9} xChannelSelector="R" yChannelSelector="G" result="edge" />
            <feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves={4} seed={seed + 5} result="crumple" />
            <feDiffuseLighting in="crumple" surfaceScale={2.2} lightingColor="#fff" result="light">
              <feDistantLight azimuth={235} elevation={58} />
            </feDiffuseLighting>
            <feComposite in="edge" in2="light" operator="arithmetic" k1={1.25} k2={0} k3={0} k4={0} />
          </filter>
        ))}
        <filter id="wood" x="-3%" y="-3%" width="106%" height="106%">
          <feTurbulence type="fractalNoise" baseFrequency=".012 .02" numOctaves={3} seed={5} result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale={22} xChannelSelector="R" yChannelSelector="G" result="edge" />
          <feTurbulence type="fractalNoise" baseFrequency=".6 .02" numOctaves={3} seed={2} result="grain" />
          <feDiffuseLighting in="grain" surfaceScale={1.6} lightingColor="#fff" result="light">
            <feDistantLight azimuth={225} elevation={60} />
          </feDiffuseLighting>
          <feComposite in="edge" in2="light" operator="arithmetic" k1={1.25} k2={0} k3={0} k4={0} />
        </filter>
      </defs>
    </svg>
  );
}
