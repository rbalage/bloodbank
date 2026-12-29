# Bloodshot on Windows

[RayCodes_Bloodshot](https://github.com/47thtechcorner/RayCodes_Bloodshot) is a community setup guide and prompt pack for running [Bloodshot](https://github.com/anomalyco/bloodshot) natively on Windows.

## Before you start

Bloodshot does not offer a published Windows standalone release yet. You need **Git for Windows**, **LLVM 19+**, **Visual Studio C++ Build Tools (x64)** and the **Windows 10/11 SDK**.

## The one-time setup prompt

Clone the repository, open the folder in Google Antigravity and paste this prompt:

```text
Read the Bloodshot repository instructions (https://github.com/anomalyco/bloodshot) and its bundled coding-agent skill.

- Set up Bloodshot natively on Windows using .\scripts\windows-setup.ps1 (keep global PATH and registry untouched).
- Compile and verify the starter film with .\scripts\bloodshot.cmd verify copper_relay, then run .\scripts\bloodshot.cmd warmup.
- Create a flat outputs/ folder for finished videos and one shared outputs/generation_benchmark_report.md (no JSON files).
```

## Manual PowerShell quick start

```powershell
git clone https://github.com/anomalyco/bloodshot.git
Set-Location bloodshot

.\scripts\windows-setup.ps1
.\scripts\bloodshot.cmd verify copper_relay
.\scripts\bloodshot.cmd warmup
```

## Production workflows

The repository also documents three production test workflows — a **3D spacecraft ad** (lights, materials, orbit camera, sound), a **glass liquid splash** (moving liquid physics, studio close-ups) and a **beat-synced title intro** (moving words timed to music) — with the prompts used to produce them.

Watch the walkthrough: https://youtu.be/BpmbS_YuO9w
