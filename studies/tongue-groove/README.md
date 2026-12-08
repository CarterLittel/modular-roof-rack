# Tongue-and-groove sizing study (2026-11-24)

Link: Wings v3 90 angle (v4/v5 share the same joint frame). Units mm. Pin at x=70, z=15. Pitch 40 (closed) to 60.5 (open).

## Measured on the v3 STL
- Tongue plate (top skin of the tongue): x 40-55, so **15 long**, **40.0 wide** (y 5-45), 5 thick (z 25-30).
- Groove (notch in the next link's top plate): x 0-15, **40.0 wide** between the side walls, open full height over the fork pocket.
- Tongue body under the plate: 38.0 wide (y 6-44) in a 40.0 pocket (1.0 per side); strap channel 30 wide, so 4 mm cheeks.
- All top fits are line-to-line in CAD: plate 40 in 40, tongue top z=25 against pocket roof z=25.

## What sets the concave lock
Collision sweep (manifold3d booleans, two links, next link rotated about the pin). At extended pitch the concave stop is the
pocket roof bearing down on the tongue just behind the pin. The roof only exists from x=L (groove length) back, so the lock
holds while the pin sits behind the groove end: pitch < about 70 - L.

Concave stop angle (deg, ends-up) by groove/tongue length L, 39.5 plate, line-to-line vertical:

| L | 45 | 49.5 | 52 | 55 | 58 | 60.5 |
|---|---|---|---|---|---|---|
| 25 | -17.5 | -36.5 | -46 | -59 | -78 | free |
| 20 | -1 | -14.5 | -31 | -56 | -65 | -70.5 |
| 18 | -0.5 | -6 | -17.5 | -38.5 | -64 | -74.5 |
| **15 (now)** | -0.5 | -1 | -4.5 | -17.5 | -38.5 | -60 |
| 12 | -0.5 | -0.5 | -0.5 | -4.5 | -17.5 | -34.5 |
| 10 | -0.5 | -0.5 | -0.5 | -1 | -7.5 | -20.5 |
| **8** | -0.5 | -0.5 | - | -0.5 | -1.5 | -8.5 |
| 5 | -0.5 | -0.5 | - | -0.5 | -0.5 | -1 |

With 0.3 vertical clearance: L=8 gives -1.5 / -1.5 / -3 / -5 / -9.5 at 45 / 49.5 / 55 / 58 / 60.5; L=15 gives -2 / -3.5 / -16.5 / -40.5 / -62.

Convex limits did not change with L (13-17 at 40, 92 at 45, 116 at 49.5, 128 at 55, free above).
Keyed-release drop path (49.5 pitch, 110 fold, 0-13 mm drop) stays clear for L = 15, 10, 8, 5.

## Recommendation
Tongue plate 8 long x 39.4 wide x 5 thick, groove 8 long x 40.0 wide. Tongue top 0.3 below the pocket roof.
Optional: tongue body 38 -> 39.2 wide (0.4 per side, cheeks 4 -> 4.6).

Not checked: FEA, the separator clamp lip on the shortened tongue top, real print clearances.
Scripts: sweep.py (sweep + placement), var.py (L variants), drop.py (release path), conf.py (clearance runs). Need trimesh, manifold3d.
