import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
import { palette } from './theme';
/** DepartReady mark: a transit route line with station dots on deep green, coral terminus. Fill 0..1 sweeps the coral arc. */
export function DepartMark({ size = 56, fill = 0.6 }: { size?: number; fill?: number }) {
  const r = 26; const c = 2 * Math.PI * r;
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Circle cx={32} cy={32} r={30} fill={palette.green} />
      <Circle cx={32} cy={32} r={r} stroke="rgba(255,248,236,0.25)" strokeWidth={3} fill="none" />
      <Circle cx={32} cy={32} r={r} stroke={palette.coral} strokeWidth={3} fill="none"
        strokeDasharray={String(c)} strokeDashoffset={String(c * (1 - Math.max(0, Math.min(1, fill))))}
        strokeLinecap="round" transform="rotate(-90 32 32)" />
      <Path d="M18 44 L30 30 L40 36 L47 21" stroke={palette.paper} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx={18} cy={44} r={4.5} fill={palette.paper} />
      <Circle cx={30} cy={30} r={4} fill={palette.green} stroke={palette.paper} strokeWidth={2.5} />
      <Circle cx={47} cy={21} r={5} fill={palette.coral} stroke={palette.paper} strokeWidth={2} />
    </Svg>
  );
}
/** Backwards compatible alias for shared screens (welcome). */
export const LoopMark = DepartMark;
