# Earlier chat: "modular roof rack design" (reference)

Imported 2026-11-22. The share link could not be read, so this summary comes only from the outputs Carter uploaded (5 images, 4 CAD files). Anything that was said in the chat but not captured in these files is missing.

## Files

| File | What it is |
|---|---|
| `cad/Wings v3 90 angle.stl` | v3 link. Byte-identical to `simulator/Wings v3 90 angle.stl`, the link the simulator and joint study use now. |
| `cad/Wings_v3_concept_lightened.step` | v3 with tail pockets and tongue relief (concept edit, exported 2026-11-22 14:37). |
| `cad/Wings_v4.step`, `cad/Wings_v4.stl` | v4 link (exported 2026-11-22 15:06, the newest file). |
| `images/map_v3.png` | FEA: v3 as drawn, worst-case stress over all four load cases. |
| `images/map_v3c.png` | FEA: lightened concept, "19% less material". |
| `images/map_v4.png` | FEA: v4, "closed exterior, 12% less material". |
| `images/wrap_compare.png` | Bend comparison, v3 vs v4. |
| `images/wing_strap_kayak_closeup.png` | Render: two wing-link straps over a kayak on crossbars. |

## What the outputs show

**Design path:** v3 → lightened concept (tail pockets + tongue relief, -19% material) → v4 (lightening kept inside, closed outer skin, -12% material). v4 gives up some of the weight saving to keep a closed exterior. Carter (2026-11-22): v4 is an updated working model, but not necessarily the main link, because it does not include the joint changes decided since (3/5-link sections, 4.2 mm gated ears, keyed end coupler).

**Envelope (measured from the STLs):** v3 and v4 share the same outer envelope and pin frame: 75 mm long, 118.7 mm chord (y -12.5 to 106.2), 25 mm tall (z 5 to 30). So v4 drops into the same pitch, clamp and bar-count math as v3.

**Stress (FEA, log scale 0.2–30 MPa):** in every version the peaks (around 10–30 MPa) are at the pin/ear roots on the fork end and along the edge of the strap channel near the pin. The pocketed tail in the concept carries more stress than the solid v3 tail but stays mostly under 10 MPa. The thin trailing edge of the wing tail is barely loaded in all three. The four load cases themselves are not named in the images.

**Bend range (wrap_compare.png):** v3 reaches about 15° per joint when pulled tight, so a v3 strap only makes a wide, shallow arc. v4 is shown at 45° per joint and its limit is about 70°, enough to close into a small ring. This is the main functional change: v4 can wrap much tighter curves (small kayak hulls, round bars, cargo).

**Use case render:** wing-link straps run from the crossbar ends up over the kayak hull, tightened by the internal strap.

## Notes and open questions

- The STL volumes are almost the same (v3 ≈ 79,500 mm³, v4 ≈ 79,000 mm³), even though the v4 FEA image says 12% less material. The 12% may be measured against a different v3 baseline, or the v4 STL mesh may not be watertight. Check it in CAD.
- The current joint plan (sections, keyed coupler that releases at about 90° of fold) was designed around v3's small bend. With v4 bending up to about 70°, check that a coupler can't release by accident when a strap is wrapped tightly.
- The simulator still models v3's about 15° per joint. It needs v4's bend limit.
- Which material and print settings the FEA assumed is not recorded here.
