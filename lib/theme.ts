import { useWindowDimensions } from 'react-native';
/**
 * DepartReady design tokens.
 * Identity: transit map on paper. Cream paper #FFF8EC, deep green
 * #0B5D4E primary, coral #FF6B4A accent, ink #14201C. Display face
 * Outfit 700/800 via @expo-google-fonts/outfit, a family not used by
 * the previous app (FixFirst used Archivo).
 * Deliberately unlike FixFirst (blueprint navy and yellow, top
 * segmented tabs, dashed ticket cards): DepartReady uses a bottom
 * flat dock with a raised center Depart button, a data hero built
 * around one huge leave by time, a vertical route line with station
 * dots, and a train dot travelling along a line as its refresh motif.
 */
export const palette = {
  green: '#0B5D4E', greenDeep: '#073F35', greenSoft: '#D9EDE4',
  coral: '#FF6B4A', coralDeep: '#C7431F', coralSoft: '#FFE3D9',
  paper: '#FFF8EC', ground: '#FFF8EC', groundDeep: '#F5EAD2',
  surface: '#FFFFFF', surfaceSoft: '#FBF1DC',
  ink: '#14201C', inkSoft: '#46564F', inkLight: '#7E8F87',
  body: '#2E3D37', muted: '#E9DCC0', line: 'rgba(11, 93, 78, 0.22)',
  ok: '#0B5D4E', okSoft: '#D9EDE4', warn: '#B45309', warnSoft: '#FEF3C7',
  error: '#B91C1C', errorSoft: '#FDE3E3', success: '#0B5D4E', successSoft: '#D9EDE4',
  glass: 'rgba(255, 255, 255, 0.82)', glassStrong: 'rgba(255, 255, 255, 0.96)',
  forest: '#0B5D4E', forestDeep: '#073F35', forestSoft: '#D9EDE4',
} as const;
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radii = { sm: 10, md: 16, card: 28, sheet: 36, pill: 999, input: 16 } as const;
export const font = { display: 'Outfit_700Bold', displayHeavy: 'Outfit_800ExtraBold', bold: 'Outfit_700Bold' } as const;
export const type = {
  display: { fontFamily: font.displayHeavy, fontSize: 36, lineHeight: 40, letterSpacing: -0.4 },
  displayWide: { fontFamily: font.displayHeavy, fontSize: 52, lineHeight: 56, letterSpacing: -0.6 },
  heroTime: { fontFamily: font.displayHeavy, fontSize: 64, lineHeight: 68, letterSpacing: -1.2 },
  title: { fontFamily: font.display, fontSize: 23, lineHeight: 29, letterSpacing: -0.2 },
  subtitle: { fontSize: 17, lineHeight: 24, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '700' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.6 },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '700' as const, letterSpacing: 1.2 },
} as const;
export const shadows = {
  card: { shadowColor: '#0B5D4E', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.13, shadowRadius: 22, elevation: 6 },
  glow: { shadowColor: '#FF6B4A', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.42, shadowRadius: 18, elevation: 8 },
  float: { shadowColor: '#0B5D4E', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 12, elevation: 3 },
} as const;
export type Breakpoint = 'compact' | 'medium' | 'wide' | 'desktop';
export interface Responsive { breakpoint: Breakpoint; width: number; contentMaxWidth: number; pad: number; columns: number; twoPane: boolean; display: typeof type.display | typeof type.displayWide; }
/** Breakpoints cover 360/390/430 phones, 600 foldable folded, 840 tablet/unfolded, 1024 and 1440 desktop. */
export function useResponsive(): Responsive {
  const { width } = useWindowDimensions();
  if (width < 600) return { breakpoint: 'compact', width, contentMaxWidth: width, pad: 18, columns: 2, twoPane: false, display: type.display };
  if (width < 840) return { breakpoint: 'medium', width, contentMaxWidth: 640, pad: 24, columns: 3, twoPane: false, display: type.displayWide };
  if (width < 1280) return { breakpoint: 'wide', width, contentMaxWidth: 1000, pad: 30, columns: 4, twoPane: true, display: type.displayWide };
  return { breakpoint: 'desktop', width, contentMaxWidth: 1120, pad: 36, columns: 4, twoPane: true, display: type.displayWide };
}
