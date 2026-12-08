# Rollover strength: aluminum vs strong plastic (2026-12-08)

Linear static FEA of the two current links, in a car rollover, made from 6061-T6 aluminum, 7075-T6 aluminum, glass-filled nylon (PA66-GF30) and polycarbonate. Units are mm, N, MPa.

## Short answer

- **Aluminum links are strong enough. Plastic links are not**, if a hard edge or curb takes the roof load.
- In crush, one 6061 link takes about **19 kN (Flush v6) to 22 kN (Wings v5) before it first yields**. So 4 links could carry the full roof-standard load of about 75 kN (3 x the weight of a 2,500 kg vehicle) before any of them yield. That is at least as strong as the roof skin around them.
- Glass-filled nylon takes **8 to 10 kN per link at room temperature, and only 5 to 6 kN on an 80 °C summer roof**. That passes when the load is spread out like the test plate. It fails when the first contact is an edge (about 7.5 to 12.5 kN per link). Polycarbonate fails both cases.
- **The weak point in every material is the printed Ø5 pin stubs**, not the link body. A 6061 joint yields at **3.6 kN** (Flush v6) or **1.6 kN** (Wings v5, which has longer stubs). That is below the 6.7 kN break load of a 1" ratchet strap. **Swapping them for an Ø8 steel through-bolt** raises the joint to about **33 kN in 6061**, but only 9.6 kN in nylon, because the ear holes crush under the bolt.
- **Recommendation:** 6061-T6 links with steel through-bolts at every joint (or at least at section ends and anchors). Use 7075 only if you want to slim the link. Keep plastic for covers, trim and end caps.
- **Weight:** a 6061 link is 228 g (Flush v6) or 188 g (Wings v5). PA66-GF30 is about half that. All five flush channels (110 links) come to about 25 kg in 6061, or 12.6 kg in nylon.

The governing risk is not the links. It is the roof and the crossbar mounts (see "What this does not cover").

## Results: load per link at first yield (kN)

From `renders/0-capacity-vs-rollover-demand.png` and `source/capacities.json`. The value in brackets is at 80 °C.

| Material (yield, MPa) | Flush v6 crush + scrape | Wings v5 crush | Flush v6 joint, printed pins | Wings v5 joint, printed pins | Ø8 steel bolt joint |
|---|---|---|---|---|---|
| 6061-T6 Al (276) | **18.9** (17.1) | **22.1** (20.0) | 3.6 | 1.6 | **33.1** |
| 7075-T6 Al (503) | **34.5** (32.2) | **40.2** (37.6) | 6.5 | 2.8 | **37.2** |
| PA66-GF30, conditioned (120) | 8.2 (5.1) | 9.6 (6.0) | 1.6 | 0.7 | 9.6 |
| Polycarbonate (62) | 4.2 (3.1) | 5.0 (3.6) | 0.8 | 0.35 | 5.0 |

### What one link has to take (demand)

- Roof standard: FMVSS 216a requires the roof to take 3 x the vehicle's GVWR from a 762 x 1,829 mm plate. IIHS "good" requires 4 x the curb weight. For a mid-size SUV, both come to about **75 kN** on one side of the roof.
- **Flush, plate contact:** the plate covers about half the roof width across all 5 channels, so about 60 links share it, or **1.25 kN per link**. I assumed the links take all of it and the roof skin takes none, which is conservative.
- **Flush, edge contact** (curb, ditch edge, or the start of the roll): 2 links per channel x 5 channels = 10 links, or **7.5 kN per link**.
- **Crossbars, plate contact:** 2 bars x 12 links = 24 links, or **3.1 kN per link**. The rack sits above the roof, so it takes the load first.
- **Crossbars, edge contact:** 2 bars x 3 links = 6 links, or **12.5 kN per link**.
- **Joint pull:** a link joint should outlast the strap, so the strap breaks first. A 1" ratchet strap breaks at about 6.7 kN (1,500 lbf). Ground scrape in the edge-contact case adds up to 0.6 x 7.5 = 4.5 kN per link along the chain, if the tray floor doesn't hold it by friction.

## Stress maps

All maps are drawn per 1 kN of load, on a log scale from 0.1 to 100 MPa. To read one at another load, multiply. For example, at 7.5 kN, 10 MPa becomes 75 MPa.

| File | Load case | Peak (MPa per kN) | Where |
|---|---|---|---|
| `1-flush_crush.png` | 1 kN down on the flat top, tray floor support | 9.8 | Fork ear and groove corner, top skin over the slot |
| `2-flush_crush-scrape.png` | + 0.6 kN friction along the chain | 14.6 | Root of the tongue body above the floor contact (x 40, y 52) |
| `3-flush_pin-pull.png` | 1 kN on the pin stubs, slot end fixed | 77.5 | Root of the pin stub where it meets the tongue |
| `4-wing_crush.png` | 1 kN on the top of the wing core, flat bottom on the bar | 12.5 | End of the slot (x 35.5) |
| `5-wing_crush-scrape.png` | + 0.6 kN friction | 11.0 | Same place |
| `6-wing_pin-pull.png` | 1 kN on the pin stubs | 177 | Root of the pin stub. The stub is longer, so it bends more. |

The fork ears themselves peak at only about 15 MPa per kN in the pull case. The gated-ear concern from the keyed-link work is real, but the ears are 5 to 10 times less critical than the pin stubs.

## Assumptions

- **Geometry:** `flush-roof/cad/Flush_v6_standard-link.stl` (84,300 mm³) and `flat-top-compare/Wings_v5_FLAT-BOTTOM_standard-link.stl`, the current main standard link, including its two internal pockets (69,560 mm³). Meshed into linear tetrahedra: 217k for Flush v6 and 573k for Wings v5.
- **Material model:** linear elastic, isotropic, one material per link, judged by von Mises stress at first yield. Plastics have no clear yield point, so I used tensile strength. Nylon is "conditioned" (50% RH, which is lower than dry). The 80 °C values are typical datasheet drops. Results don't include: impact rate effects, plastic collapse after first yield (aluminum has a lot of reserve past first yield; GF nylon and cold PC crack instead), creep, UV, or fatigue.
- **Stress metric:** element stress averaged to the nodes, ignoring anything within 1.5 mm of the support patches, which are mathematical spikes from the idealised support.
- **Crush supports:** the flush link sits on the tray floor on its lowest face (1,050 mm²). The wing link sits flat on the crossbar (1,650 mm²). The load goes evenly onto the highest face: the whole flat top for Flush v6 (3,990 mm²), and only the 30 mm-high core band for Wings v5 (2,150 mm²).
- **Pull case:** the neighbouring pin presses the slot end at x = 7. The load goes on the −x half of the link's own Ø5 pin stubs. That is the chain pulled to full pitch.
- **Bolt joint numbers are by hand, not FEA:** Ø8 grade 8.8 steel in double shear is 37 kN. Bearing on 2 x 5 mm ears is 8 x 10 x 1.5 Sy for aluminum, and 8 x 10 x strength for plastics. The lower of the two is used.
- Only single links were modelled. Contact between links (tongue plate bearing in the groove) was not.

## What this does not cover (the bigger risks)

1. **Cutting channels into the roof.** Roof crush strength comes from the side rails, the pillars and the transverse roof bows, not the skin. Five 132 mm wide, 26 mm deep channels must not cut through the rails or bows. The tray has to be a structural part bonded and bolted to the rails. Done that way, an aluminum tray with aluminum links works like five extra roof bows and could make the roof stronger. Done badly, it makes it weaker. The tray was not analysed. It is the next thing to model.
2. **Crossbar mounts.** In a rollover, a crossbar rack fails at the towers and the roof-rail clamps long before a 22 kN aluminum link would yield. Aftermarket racks are not part of FMVSS 216a testing. The links are not the weak point there.
3. **Anchors and ratchet.** The Ø8 ball-lock end pins and the ratchet cassette carry the full strap tension, and they were not modelled.

## Next steps worth doing

- Replace the printed pin stubs with a Ø8 steel through-bolt or shoulder bolt (Carter's bolt option), and fillet the stub/tongue root (R1 or more) if stubs stay on any link.
- Run FEA on the channel tray bonded to a roof-bow section under the 216a plate, with links in place.
- Test-crush a single machined 6061 link: it should go well past 19 kN before it collapses.

## Source

`source/`: `fea.py` (P1 tetrahedral solver, pyamg), `run.py` (load cases), `render.py`, `summarize.py` (capacities and chart), `mesh.py` (gmsh; Wings v5 was meshed with TetGen, with the internal pockets removed), plus the result JSONs.
