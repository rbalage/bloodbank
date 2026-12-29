# Bloodshot vs Blender — six scenes, timed

[Bloodshot vs Blender](https://github.com/iamdega/bloodshot-vs-blender) writes six 3-second scenes twice — once for Bloodshot (a code-first film studio written in Blood), once for Blender (Python). Same design, same resolution and frame rate, same PC, timed from launch to finished MP4.

## Results

| Scene | Bloodshot | Blender |
|---|---|---|
| Black hole: light bent by gravity, GPU shader | **15 s** | 35 s |
| Game of Life: 5,184 glowing cells, path traced | **1 min 52 s** | 2 min 22 s |
| Wrecking ball: 351 bricks, rigid-body physics | 4 min 26 s | **1 min 43 s** |
| Fireball: fire and smoke simulation | **3 min 32 s** | 6 min 48 s |
| Glass and gold: dispersion, metal, depth of field | 8 min 07 s | **2 min 21 s** |
| Kinetic type: 2D motion graphics | 13.0 s | 12.7 s |
| **Total** | 18 min 25 s | **14 min 02 s** |
| Highest video memory use | **1.1 GB** | 3.2 GB |

Measured on Windows 11 with a GeForce RTX 5070 Ti, a Ryzen 7 7800X3D and 32 GB of memory. 1920×1080, 30 fps, 90 frames. Everything recorded — including power and memory — is in [`results/results.json`](https://github.com/iamdega/bloodshot-vs-blender/blob/main/results/results.json).

## Read this before quoting the numbers

- One timed run per film — treat small gaps as ties.
- Bloodshot compiles each film first; that took 8 to 39 s per scene and is `compile_s`, not part of the table.
