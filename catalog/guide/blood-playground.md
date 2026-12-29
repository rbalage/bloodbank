# Blood Playground — try Blood in the browser

The [Build on Blood Playground](https://build-on-blood.github.io/blood-playground/) runs **real Blood programs, compiled to WebAssembly**, entirely on the page — no install, no server. The code never leaves the visitor's device.

- Compiled with the Blood toolchain (v0.0.25, target `wasm32-wasip1`), run by a minimal WASI host that grants exactly two capabilities: print and exit.
- **Nine examples**, each with its `.blood` source beside the compiled module: Hello, FizzBuzz, Fibonacci, Word Play, Shapes, plus four spells from the Blood Grimoire — Blood Strike, Heart Strike, Mark of Blood and Blood Tap.
- Zero dependencies, zero external requests — the page works offline and on a phone.

Repo: [build-on-blood/blood-playground](https://github.com/build-on-blood/blood-playground)
