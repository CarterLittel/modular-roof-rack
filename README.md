# Modular Roof Rack

A strap made of hinged links that **bends one way and locks flat the other way**. A ratchet strap runs through the links. Wrapped over a curved item (kayak, surfboard, canoe) the chain follows the curve. Pushed the other way it locks into a rigid flat board that clamps flat items (skis, snowboards) and can carry other items on top.

The first use is a car crossbar ("wing" links with an airfoil top). The same idea could replace planks on pallets: two chains strap the load down and also form a flat deck above it. Aircraft cargo holds are another possible use.

> Status: design and prototyping. This is not a released product.

## Interactive tools

| Tool | Path | What it does |
|---|---|---|
| Link Rack Configurator | [`docs/configurator/`](docs/configurator/) | 3D fit and force tool: link type, section kit, crossbar length, loads and separators. Approximate, not FEA. |
| Detachable Link Joint | [`docs/joint-study/`](docs/joint-study/) | Joint study: v3 bend envelope from a collision sweep, concepts A to D, and the keyed fold-to-release coupler. |

`docs/` is ready for GitHub Pages (Settings → Pages → deploy from branch `main`, folder `/docs`). Pages on a private repo needs a paid GitHub plan. Otherwise, clone the repo and open the HTML files locally. The configurator loads `models.js` (the link meshes) next to it and three.js from a CDN.

## Repository layout

```
cad/
  keyed-link-v5/     Latest: keyed section-start, section-end and standard links, assemblies, cadquery source
  flat-top-compare/  Wings v5 standard link flipped to a flat top, next to the flat-bottom one
  flush-roof/        Flush in-roof 5-channel concept: Flush v6 links, pivot caps, roof tray, ratchet cassette, fin separator, source
  keyed-link-wip/    Work-in-progress versions of the same parts
  reference/         Wings v3 (90 angle), v3 lightened concept, Wings v4 (STEP + STL)
  separator/         Separator clamp half ("Clamps side")
  legacy/            Older Scale / wing links (outdated)
renders/
  mockups/           Car mockups (v3 link), end-pin mockups (v2 horizontal pin, v1 vertical), old Long Bolt set, three.js scene sources
  keyed-link-v5/     Renders of the v5 keyed parts
  flat-top-compare/  Flat-top vs flat-bottom link renders
  flush-roof/        Flush in-roof concept renders (stowed, unpin and lift, kayak + surfboard, mattress, car scenes)
studies/
  tongue-groove/     Tongue plate / groove sizing sweep (recommends 8 long x 39.4 wide)
  spine-comparison/  Link chain vs flexible spine flexibility chart
  rollover-strength/ Rollover crush FEA, 6061/7075 aluminum vs PA66-GF30 and PC
  aero-noise-fuel/   Drag, fuel and noise comparison of roof options (in progress)
reference/           FEA maps, wrap comparison and a summary of the earlier design chat
docs/                Interactive tools (static HTML)
```

## Current design decisions

All units are mm unless noted.

### Link
- **Main link: Wings v3 (90 angle).** 75 long, 25 tall, 119 chord, wing-shaped top with a thin tail and many contact points underneath. Pin at x=70, z=15. 5 mm pin in a 6 mm slot (x 7 to 35.5).
- **Wings v4** is an updated working model (same envelope and pin frame, internal lightening, closed skin, bends about 70 to 78° per joint vs about 15° pulled tight for v3). It is not the main link yet because it lacks the joint changes below.
- Joint pitch runs from 40 (closed, plates touching, rigid) to about 60.5 (fully extended). **Joints must extend to bend**: links spread over curved items and sit closed when flat. So the length over an item can be at most about 1.51x its width.

### Sections and keyed couplers
- The chain is built from **3- and 5-link sections plus a 2-link trim**, because a fixed link count fails both ways (too short for big items, slack for small ones).
- Inside a section the joints are permanent (closed ears, round pins). Only the section ends are couplers: a **gated fork on the first link** and a **flatted pin on the last link**.
- v5 keyed coupler (`cad/keyed-link-v5/`): a 4.0 mm gate in the outer ear wall, pin tips with flats 3.6 mm apart. It releases only at **103 to 117° of convex fold** with the strap out (fold to the stop at about 117.5°, then slide off). Concave release is blocked.
- Open: no FEA on the gated ear yet (the ear root is the FEA hot spot), locked overlap is only about 0.35 per side, and the pins are printed, not steel.

### Crossbar and kit
- Carter's crossbar: 46 in long, 40 in (1,016 mm) working space after the ratchet is installed. That holds 25 v3 links flat.
- Configurator default kit: base chain 5, 5, 5, 5, 3, 2 with spares 3, 3, 2.

### Separator clamp
- Two mirrored halves (each 30 x 25 x 75) bolted above and below the bar. It grips the exposed tongue at a section end, which is where the chain splits between zones (for example kayak | skis).

### Strap ends
- A **horizontal ball-lock pin** (90° to the crossbar, along the car) through the sewn webbing loop on each side. Suggested 5/16 in (8 mm) stainless pin, about 2.5 in grip, in double shear. Pull one pin to swing the chain open like a gate and load under it.

### Studies (summaries; details in `studies/`)
- **Flush in-roof concept** (`cad/flush-roof/`): five roof channels, chains sit flush, split at mid with pivot caps and a fin separator. Not yet reviewed.
- **Rollover strength** (`studies/rollover-strength/`): 6061 aluminum links pass the crush cases, glass-filled nylon and PC fail edge contact. The printed Ø5 pin stubs are the weak point; Ø8 steel through-bolts fix it. Recommendation: 6061 links with steel bolts.
- **Tongue and groove** (`studies/tongue-groove/`): a shorter plate keeps the concave lock to longer pitch. Recommended 8 x 39.4 plate in an 8 x 40 groove (not yet adopted in CAD).
- **Aero, noise and fuel** (`studies/aero-noise-fuel/`): still running, files are a snapshot.

## Next steps
- FEA or a pull test on the gated section-start ear.
- Decide between v3 and v4 as the base body for the keyed parts.
- Test-print a 3-link and 5-link section and check retention and release angle.
