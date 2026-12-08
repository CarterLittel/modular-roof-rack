# Flush in-roof strap system (concept, 2026-11-24)

> In this repo the renders for this folder are in [`renders/flush-roof/`](../../renders/flush-roof/).

No crossbars or towers. Five transverse channels are cut into the roof. Each holds a chain of links that sits flush with the roof skin, with a retracting ratchet cassette at one end of the channel and a removable separator in the middle. Units are mm.

## Which link, and why

**Body: `Scale Cutout 0.5 0.75.stl`** (project root). It is the only earlier model with a **flat top across the whole chord**: z = 30 from the leading edge to the 3 mm tail, with the airfoil curve on the underside. v3, v4 and v5 are the opposite (flat bottom, sloped wing top). The Long links are flat on both sides but only 50 mm wide. The Wing small segment v1 also has a flat top, but its tail is blunt and its chord is shorter.

The Cutout body has the same pin frame as v3/v4/v5: pin at x=70 z=15, 6 mm slot from x 7 to 35.5, ears at y 0–5 / 45–50. That means the newer joint work carries straight over. **Flush v6** = Cutout body plus:

- the tongue/groove recommendation: an 8 mm long, 39.4 wide, 5 thick tongue plate (x 40–48) in an 8 x 40.0 groove cut through the fork's top skin. The top stays flat and continuous at closed pitch.
- the v5 keyed coupler, unchanged: a 4.0 mm gate in the outer ear wall on section-start links, and Ø5 pin tips with 3.6 mm flats clocked for a 110° fold on section-end links.

Envelope: 75 long, 123.7 chord, 25 tall. Pitch is still 40–60.5.

## Layout (one channel)

Channel-local frame: X runs across the car (+X = passenger/curb side = free end), Y runs fore-aft, Z = 0 at the roof skin.

```
 cassette | fork cap (fixed pin X=-526) | left half 5,3,3 | end cap (pin X=-6) |fin X=12| fork cap (pin X=30) | right half 5,3,3 | end cap (pin X=550, free end)
 X -660 ..................................................................................................................................... X 585
```

- **Channel tray:** 1,245 long inside, 132 wide (4 mm gap each side of the 123.7 chord), 26 deep, with 6 mm drain gutters along both walls. There are deeper pockets (34) under each pivoting cap, an 84 deep cassette pocket, pin-handle recesses on the front wall, and a 20 mm bonding flange that sits under the 0.8 mm roof skin. Drain outlets are at both ends.
- **Chain:** 22 links per strap, as two independent halves of 11 links (sections 5, 3, 3 each). That's the same link count as the earlier 25-link bar math, less the room taken by the caps and the cassette.
- **Why every anchor is a pivot:** the links lock against concave bending (that is what makes the strap rigid), so a chain lying in a flush channel can't rise out of it at a fixed end. Each half therefore ends in a cap whose end is rounded (R15) about a cross pin, and the whole half swings up from there. A collision sweep confirms all four pivots clear the tray and their neighbours from 0 to 90° (`source/pivotcheck.py`).
- **Free end:** a horizontal Ø8 ball-lock pin (along Y, 90° to the strap, which matches the earlier strap-end decision) through both tray walls and the end cap. The strap's sewn loop sits in the cap's slot around the pin. It needs a captive sleeve so the loop stays in the cap when the pin is pulled. The cap couples into the first link with the keyed coupler, so add-on sections clip in at this point.
- **Mid station / separator:** a continuous chain can't form the V that two items need at the middle (concave lock again), so the strap is split there. One half ends in a fork cap and the other in an end cap, and each is pinned with its own ball-lock pin, 36 mm apart. The webbing runs through both caps. The **removable separator** is a 5 mm fin that drops into slots in both tray walls between the two caps (with a window for the webbing) and stands 90 mm proud. Pull the two mid pins and the strap works as one full-width span.
- **Ratchet cassette** (driver side): a spring-retract reel plus a ratchet spindle in a 113 x 128 x 80 housing. The flush lid *is* the ratchet lever: lift it and pump. The release and retract buttons are on the lid, and the webbing leaves through a slot in line with the links' strap channel. The internals are placeholders sized to show packaging, not a mechanism design.

## Use

1. Pull the free-end ball-lock pin. The right half swings up from its mid pivot like a gate, and the reel pays out webbing. For a full-width item, also pull the two mid pins.
2. Put the item under it. Lower the chain over it and re-pin the free end.
3. Press retract to take up the slack, then pump the lid lever to ratchet tight.
4. When you unload, release, and the reel pulls the chain back into the channel, flush.

## Checked fits (from the renders' chain solver; pitch limit 60.5)

| Load | Straps | Links needed | Result |
|---|---|---|---|
| Twin mattress 990 x 200, full span (mid pins out) | all 5 | 22 at 58–61 mm | Fits with the stock chain. Ch5 is at the 60.5 limit because of the roof slope. |
| Surfboard 500 x 62 on the right half | 2, 5 | 11 at 52–55 | Fits with the stock half. |
| Kayak 470 x 290 on the left half | 1, 4 | 17 at 58–60 | **Needs +6 links per strap** (two 3-link add-on sections, shown blue in the renders). |
| Kayak alone, full span | 2 | 22 | Should fit (about 1,500 of 1,527 reach), not rendered. |

Rule of thumb: one half takes items up to about 500 wide, and a tall item on a half needs about 2 extra links per 100 mm of height.

## Open engineering questions

- **Roof structure:** five 1.25 m cut-outs remove most of the skin's span. The trays have to become structural roof bows (steel or aluminium, bonded and welded to the side rails), and roof-crush strength has to be re-proven. Aligning channels with the existing bows is the obvious start.
- **Depth and headroom:** the channel is 26 mm plus a 6 mm gutter under the skin, and the cassette is 84 mm. A typical skin-to-headliner gap is about 20–40 mm, so the cassettes likely need to sit outboard over the door-frame or rail area, not over heads.
- **Sealing and drainage:** the tray is a sealed wet channel outside the cabin. The gutters drain to sunroof-style hoses down the pillars. Leaves, grit and ice in the 4 mm side gaps and in the pivot pockets are a real risk, as is wind whistle across the gaps.
- **Chain length vs. tall items:** see the table. The alternative is to let the chain float on the webbing, with bare strap from the roof to the item, but the keyed coupler can't release with the strap inside it.
- **Ratchet side:** you load and pin from the curb side but ratchet from the driver side. The options are alternating sides per channel or a remote lever.
- **Loose pins:** that's 3 ball-lock pins per strap (15 on the roof). They should be tethered.
- **Carried over:** no FEA yet on the gated ear. A black part on a roof in sun runs at about 80 °C, so printed parts need a material choice for UV and heat.

## Files

- `cad/` STEP + STL: `Flush_v6_standard-link`, `Flush_v6_section-start-link`, `Flush_v6_section-end-link`, `end-cap`, `mid-fork-cap` (also used at the cassette end on a fixed pin), `roof-channel-tray`, `ratchet-cassette_housing / _reel / _spindle / _lid-lever`, `separator` (the fin). The link and cap STEPs are faceted solids converted from the mesh booleans. `channel-assembly_stowed.glb` is one stowed channel (interference check: 0 hits).
- `renders/` 1 stowed, 2 top, 3 unpin and lift, 4–5 kayak + surfboard, 6 mattress, 7 separator fin, 8 cassette lever up, 9 channel section.
- `source/` `links.py`, `endparts.py`, `parts.py` (cadquery), `assemble.py`, `pivotcheck.py`, `mesh2step.py`, and the three.js scene (`flush_scene.js`, `index.html`, `render.js`; needs three@0.160, three-bvh-csg@0.0.16, three-mesh-bvh@0.7.6).
