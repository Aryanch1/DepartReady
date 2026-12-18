# DepartReady — Design

## Identity (distinct from FixFirst)

FixFirst was blueprint navy and yellow, Archivo, top segmented tabs, dashed
ticket cards. DepartReady is a transit map on paper: cream paper `#FFF8EC`,
deep green `#0B5D4E` primary, coral `#FF6B4A` accent, ink `#14201C`, Outfit
700/800 display type, bottom flat dock with a raised coral Depart button in
the center, a data hero built around one huge leave by time, a vertical
route line with station dots, rounded 28px cards, frosted glass hero, spring
press states, and a custom refresh motif: a train dot travelling along a
line that fills with green (header button on web, pull to refresh on native).

## Tokens

- Palette, spacing (8 point), radii (cards 28, sheets 36, pills full),
  type scale and shadows live in `lib/theme.ts`; no one off styles in screens.
- Buttons: gradient pill primary (green, coral for the main action) with
  glow shadow; frosted ghost secondary; every tappable springs to 0.95,
  chips pop on select, haptics on primary actions.
- Glass uses the two layer structure (outer shadow, inner clipped blur) so
  Android never paints a hard plate behind a frosted surface.

## Full flow inventory

1. Splash (cream, route mark) → Welcome gate: Continue with Google, Create
   account (name, email, password, confirm with match check), Log in with
   Forgot password reset flow, Continue without an account (per visit guest).
2. Plan (home): huge leave by hero, status pill, live countdown, destination,
   arrival time with quick chips, transport mode chips, travel and buffer
   steppers, packing checklist, save trip, see timeline.
3. Timeline (center Depart button): station dot route, get ready → leave by
   (coral) → travel → buffer window → arrive, packed summary, coach next step.
4. Trips: saved trips with leave by, one tap use, delete; history with one
   tap reuse and clear history; empty states with a next step.
5. Coach: three kinds (plain words plan, running late message, packing
   checklist), optional note, labelled DEMO or LIVE badge, tips, ask a
   question. Bouncing dots while it writes, never a frozen screen.
6. Settings: profile (picture, name, email, sign in method, password reset,
   sign out) or guest account card, departures shortcuts, history, help and
   about with the version read from app config.
7. Help: plain answers, buffer guidance, data note, disclaimer.
8. States: invalid arrival time inline error, saved and reused banners shown
   where the change lands, empty trips and history, guest mode note.

## Transition and animation plan

- Screens slide from the right (stack); dock tabs swap instantly with a
  haptic tick and a coral active dot; the raised Depart button is always one
  thumb reach away.
- Cards rise in with staggered springs; timeline stops stagger down the
  route line; the leave by stop is coral so the eye lands on it first.
- Hero time and status recompute live every 20 seconds and on refresh; the
  refresh train dot scrubs along its line while active, then settles.
- Press states spring compress and overshoot back; selector chips pop when
  they become selected; checklist boxes fill green with a check.

## Responsive

Breakpoints in `useResponsive`: compact under 600 (360/390/430 phones, single
column), medium 600 to 840 (foldable folded, capped column), wide 840 to
1280 (tablet and foldable unfolded, two pane plan), desktop 1280 and up
(1440, centered shell). No horizontal scrolling, tap targets at least 44px,
text wraps instead of truncating.

## Per screen quality and distinctness check

| Screen | Premium quality | Distinct from FixFirst |
| --- | --- | --- |
| Welcome | Bold Outfit headline, route mark, pill actions | Cream paper and green, no blueprint grid |
| Plan | Huge leave by number, glass hero, quiet labels | Data hero, bottom dock, mode chips with icons |
| Timeline | Station dots, coral leave stop, staggered rise | Vertical route line, no ticket stubs |
| Trips | Big trip names, leave by in coral, pill actions | Saved journeys list, no urgency gauge |
| Coach | Kind chips, labelled badge, calm message card | Running late message kind is new |
| Settings | Glass cards, profile first, dock stays | Same accounts system, new identity |
| Help | Quiet cards, plain answers | Buffer guidance, no repair content |

No screen could be mistaken for FixFirst: navigation, hero, palette, font,
card shape and refresh motif all differ.
