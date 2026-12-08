# Flat-top vs flat-bottom standard link (2026-12-01)

> In this repo the renders for this folder are in [`renders/flat-top-compare/`](../../renders/flat-top-compare/).

Carter asked for the main link redesigned so the top is flat again, as a middle (standard) piece to compare with the current flat-bottom one.

| File | What it is |
|---|---|
| `Wings_v5_FLAT-BOTTOM_standard-link.step/.stl` | The current main middle link, unchanged (copy of `keyed-link-v5/Wings_v5_keyed_standard-link.step`, which is the v4 body). |
| `Wings_v5_FLAT-TOP_standard-link.step/.stl` | The new flat-top version. |
| `Wings_v5_FLAT-TOP_standard-link_no-nose-hole.stl` | Same, with the Ø6 nose access hole in the rounded leading edge filled solid (Carter, 2026-12-01: no longer needed). STL only, as asked. Source: `source/fill_nose_hole.py`. |
| `renders/compare-iso.png`, `renders/compare-end-view.png` | Three links of each at closed pitch. Flat-bottom is dark grey, flat-top is blue. |

## What changed

- **Joint core is untouched.** That is the y 0–50 band: ears, slot, pins, tongue, the 15 mm tongue plate and groove, and the strap channel. Sections and keyed start/end links still apply.
- **Wings flipped.** The rounded leading edge (y < 0) and the wing tail (y > 50) are mirrored top-to-bottom. The full 118.7 mm chord is now flat at z = 30, and the slope runs down to the trailing edge on the underside.
- Before flipping, the wing underside sat about 2.5 mm above the core floor. To fill that, the leading edge was lifted 2.5 mm, and the tail was topped up to z = 30 so its lightening pocket keeps about 3.7 mm of top skin. On the underside, the wings now sit 2.5 mm higher than the core floor at z = 5.
- Same envelope: 75 x 118.7 x 25. About 72,000 mm³ against 69,700 for the flat-bottom link (about +3%, from the top-up).

## Checked

A collision check with two links at closed pitch 40, convex bends of 20° and 45° at 49.5 pitch, 30° at 60.5, and concave -3° gives identical results for both versions. The concave lock still engages the same way.

Note: `flush-roof/cad/Flush_v6_standard-link` (2026-11-24) is a different flat-top link, built on the older Scale Cutout body with a 123.7 chord and no lightening pocket. This one is a like-for-like flip of the current main link, so the only difference in the comparison is which face is flat.

Source: `source/flip.py` (mesh booleans), `source/mesh2step_voids.py` (faceted STEP, keeps the internal pockets), `source/compare.js` (render).
