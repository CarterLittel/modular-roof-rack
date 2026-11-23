# Wings v5 keyed: sectioned chain with a fold-to-release coupler

Built 2026-11-22 from `cad/reference/Wings_v4.step`. The body, envelope (75 x 118.7 x 25 mm) and pin frame (pin at x=70, z=15, 6 mm slot x 7 to 35.5) are unchanged from v4, which shares them with v3. Units are mm.

## Parts (STEP)

| File | Where it goes | Change from v4 |
|---|---|---|
| `Wings_v5_keyed_standard-link.step` | Every link inside a section | None. Closed ears, round pins, so the joint is permanent. |
| `Wings_v5_keyed_section-start-link.step` | First link of a section (open fork end) | 4.0 mm gate cut down through the outer ear wall (y 0 to 2.6 and 47.4 to 50) under the slot, x 18.5 to 22.5, centred on v4's 7 mm drop-in notch. Pins are round. |
| `Wings_v5_keyed_section-end-link.step` | Last link of a section (tongue end) | Pin tips (outer 2.1 mm each side) are full 5 mm with flats 3.6 mm apart, turned to line up with the gate at a 110° fold. Ears are closed. |

Assemblies: `..._5-link-section_ASSEMBLY.step` (start, 3 standard, end, at 40 mm pitch), `..._two-sections-coupled_ASSEMBLY.step` (two 3-link sections), `..._release-pose_ASSEMBLY.step` (next section folded 110° and slid 7 mm off).

Section builds: 5 = start, std, std, std, end. 3 = start, std, end. 2-link trim = start, end.

## How it works

Only an end-link keyed tip in a start-link gated fork can come apart. A round pin can't pass a 4 mm gate at any angle, and a keyed tip can't pass a closed wall, so every joint inside a section stays permanent.

To unhook: take the strap out, fold the next section down to its stop (about 117°), and slide it off.

## Checked (3D boolean collision on these exact solids, pitch 49.5 mm, the gate position)

- Releases from 103° to 117° of convex fold. It is blocked at 100° and below, straight, and through normal wrapping. The fold stop starts at about 117.5°, so folding to the stop puts you in the window.
- The flats would also line up at about -70° (concave), but at this pitch the links hit each other past 0°, so it can't happen.
- With a standard (closed) fork at 110°, the tip is blocked, as intended.
- Straight at 40 mm the coupled joint is clear (0 interference).

## Not done yet / open points

- **No FEA on the gated ear.** The gate opens the outer ring at the fork ear root, which is the v4 FEA hot spot. Run FEA or print and pull-test before trusting it.
- **Retention margin is small.** When locked, the tip overlaps the wall on each side of the gate by about 0.35 mm. That's about the same as v4's own snap-in dome, but a printed ear could flex past it under a hard pull with the strap slack. A test print will show this. Making the gate narrower (for example 3.8 mm with 3.4 mm flats) adds margin.
- **The pins are printed**, as in v4. The study suggested a steel flatted pin. v4's tongue cheeks are only 4 mm thick beside the strap channel, so a steel stub would need a different way to hold it (for example a D-hole insert or a shoulder bolt through the nose access hole at x=18.8).
- v3 and the v3 lightened concept have the same joint geometry, so the same cuts apply to them if you'd rather use v3.

`source/` has the cadquery scripts (build, collision check, assembly, section sheet).
