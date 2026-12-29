# Bloodbench — vork vs Bloodshot vs Cycles

[Bloodbench](https://github.com/voyager-so/bloodbench) runs three path tracers on the same scenes, on the same two machines: **vork 0.9.6**, **Bloodshot 6b5a676** and **Cycles 5.3.0** (Blender 5.3.0). The metric is **time to equal image error** — how long each takes to reach the same image, at 10% / 5% / 3% error without a denoiser and 3% / 2% / 1% with one.

*Results of 27 December 2026. The authors make vork, one of the three; they are not affiliated with the makers of Blood or Bloodshot.*

## Who is fastest

| | Targets | vork 0.9.6 | Bloodshot 6b5a676 | Cycles 5.3.0 |
| --- | ---: | ---: | ---: | ---: |
| Apple M4 | 38 | 8 | **29** | 1 |
| NVIDIA L4, without a denoiser | 14 | **13** | 1 | 0 |
| NVIDIA L4, with a denoiser | 14 | **14** | not compared | 0 |

- Targets that no renderer reached are not counted.
- The million-balls scene and the 16-lamp scene are only in the M4 row.
- Bloodshot has no Open Image Denoise on Linux, and its own filter runs on the processor there — so the L4-with-denoiser row is between vork and Cycles only.

## In the repo

- [Results page with pictures](https://voyager-so.github.io/bloodbench/)
- [Method and protocol](https://github.com/voyager-so/bloodbench/blob/main/docs/protocol.md)
- [Scripts](https://github.com/voyager-so/bloodbench/tree/main/renderers) and raw timings
