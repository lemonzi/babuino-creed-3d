# Canopy Runner: Babuino — Ruins of the Four Rivers (3D)

An original **3D Three.js WebGL** jungle parkour platformer starring **Kael'an**, a fearless young **Sun-Runner Baboon** bounding across sunlit, rainforest-reclaimed ruins of the four rivers — featuring **7 signature 3D parkour moves**, progressive Solar Shrines, crumbling ancient slabs, low stone archways, dual 3D cameras, Canopy Sight, real-time cloth physics, procedural Web Audio, full **EN / CA / ES** localization, and a Pixel/Android-hardened multi-touch handheld PWA deck.

- **Play Live (3D Edition):** [https://lemonzi.github.io/babuino-creed-3d/](https://lemonzi.github.io/babuino-creed-3d/)
- **2D Edition:** [https://lemonzi.github.io/babuino-creed/](https://lemonzi.github.io/babuino-creed/)

---

## Features

- **Original Sun-Runner 3D Baboon Hero**: Articulated Three.js baboon with shaggy olive-ochre mane, elongated baboon muzzle, rounded furry ears, 6-segment broken-arch tail, woven charcoal-terracotta brow-band, jade-beaded chest harness with a golden Sun-Spiral medallion, and real-time 3D Verlet traveler scarf and twin terracotta-gold ribbons.
- **7 Parkour-Gated 3D Techniques**: Every move has unmistakable 3D choreography, responsive mid-air steering, forward-lane landing assist, generous auto-ledge mantle, and distinct 3D motion trails. Levels are genuinely parkour-gated with low stone lintels, wide waterfall chasms, high limestone balconies, and trembling crumbling slabs.
- **Progressive Solar Shrines & Free-Run Toggle**: Chapter I awakens all 7 moves step-by-step at glowing Solar Shrines right before matching obstacles (with golden pulse + non-blocking Technique Briefing). Chapters II & III unlock all 7 immediately, and a **Free-Run (Unlock All)** switch is always available in the Sun-Stone Guide (`P`).
- **3-Act Story & Cinematic Canopy Plunge**: Skippable **Chapter Briefings**, atmospheric **Sun-Stone Inscriptions** discovered mid-run, **Summit Call (`F`)** scattering scarlet macaws above the Sky Perch, a head-first **Canopy Plunge** into an emerald moss-and-hibiscus bed, a **2.2s hero-orbit victory salute** with letterboxed Epilogue Quote, and a full **Chapter Complete Epilogue** (including the Act III Grand Finale).
- **3 Handcrafted Chapters**:
  - **Chapter I — Sunlit Canopy Steps**: Ninety moss-swallowed limestone steps climbing above the drowned four rivers, weathered stone lioness gate, and seven Solar Shrines.
  - **Chapter II — Jade Cascade Viaducts**: Hanging ochre and terracotta river-houses, rusted crimson iron lattice trusses draped in lianas, crumbling spans, and twin waterfalls.
  - **Chapter III — Amber Crown Spire**: Root-woven arches of the old quarter, golden swarms over torchlit battlements, and the great reclaimed bell-tower crowning the valley.
- **Canopy Sight (`E` / `L3`) & Dual 3D Cameras (`Tab` / `R3`)**: Shift into rainforest-emerald primate instinct mode (vaults blaze solar gold, ledges glow electric jade, hazards glow volcanic coral) and toggle smoothly between **3D Chase Camera** (Left- or Right-Mouse Drag orbit + Mouse Wheel zoom `0.75x–1.35x`, or Gamepad Right Stick) and **3D Side Camera**.
- **Smart Input-Mode Auto-Hide (Desktop, Gamepad & Touch)**: Automatically detects Keyboard + Mouse (`desktop`), Standard W3C Gamepad (`gamepad` — Xbox / PlayStation / Switch Pro / Steam Deck), and Multi-Touch (`touch`). Touch joystick and action pads auto-hide cleanly on Desktop (even in narrow windows or touchscreen laptops) and Gamepad, and reappear immediately on real touch input; connecting or using a gamepad swaps the bottom 7-move medallion badges to controller prompts (`X`, `LB`, `RB`, `LB+RB`, `Y`, `LT`, `RT`).
- **EN / CA / ES Localization & Offline PWA**: Instant English, Català, and Español switching on Title & Guide screens, Network-First Service Worker (`babuino-3d-v5`), mobile GPU Lambert fast-path + ground contact shadow for zero white screens on Android Pixel/Mali/PowerVR, and a 100% offline single-file HTML bundle (`dist/babuino-creed-3d.html`).

---

## Controls & 7 Signature 3D Parkour Moves

### Core Controls (Keyboard + Mouse / Gamepad / Touch)
| Action | Keyboard + Mouse | Gamepad (Xbox / PS / Steam Deck) | Touch (Auto-Shown on Touch) |
| :--- | :--- | :--- | :--- |
| Move in 3D | `W` `A` `S` `D` or Arrow Keys | Left Stick / D-Pad | Bottom-Left 360° Joystick |
| Orbit 3D Camera | Left-Drag or Right-Drag on Canvas | Right Stick | — |
| Zoom 3D Camera (`0.75x–1.35x`) | Mouse Wheel | — | — |
| Toggle 3D Chase / Side Camera | `Tab` | `R3` | Top-Right `3D` Button |
| Jump / Wall-Kick / Auto-Mantle | `Space` | `A` / Cross (hold for variable jump) | `JUMP` Button |
| Smart Contextual Vault | `Shift`, `V`, or `Q` | `B` / Circle | `VAULT` Button |
| Canopy Sight | `E` | `L3` or `Select / Back` | Top-Right Sight Button |
| Summit Call at Sky Perch | `F` | `Y` / Triangle (at Sky Perch) | `CALL` Button |
| Pause / Sun-Stone Guide | `P` or `Esc` | `Start / Options` | Top-Right `P` / `GUIDE` Tile |
| Mute Audio | `M` | — | Top-Right `M` Button |
| Quick Restart | `Backspace` | `Y` (from Pause) / `X` (from Complete) | Restart in Guide |

### The 7 Parkour Moves
| # | Move | Keyboard | Gamepad | Category | 3D Role |
| :-: | :--- | :---: | :---: | :---: | :--- |
| 1 | **Front Flip** (*Sunburst Roll*) | `1` / `Z` | `X` / Square | Flip | Compact tucked forward somersault clearing briars and slipping cleanly beneath low stone archways |
| 2 | **Side Flip** (*Canopy Barrel*) | `2` / `X` | `LB` tap (or `LB` + `X`) | Flip | Platform-aware lateral 3D barrel-roll weaving through thorn slalom lanes and narrow viaduct perches |
| 3 | **Kong Vault** (*Primate Surge*) | `3` / `K` | `RB` / R1 | Vault | Explosive two-hand dive-vault catapulting across wide waterfall chasms |
| 4 | **Reverse Vault** (*Whirlwind Vault*) | `4` / `R` | `LB` + `RB` (or `LB` + `Y`) | Vault | 360° vertical-axis spin delivering towering lift onto high elevated stone balconies |
| 5 | **Gainer** (*Moon-Kick Arc*) | `5` / `G` | `Y` / Triangle | Trick | Forward-soaring moon-kick backflip carving a blazing amber arc across sunlit gorges |
| 6 | **Cork** (*Solar Helix*) | `6` / `C` | `LT` / L2 | Trick | Master off-axis twisting corkscrew trailing a twin jade-gold solar helix at peak flow |
| 7 | **Thief Vault** (*Phantom Stride*) | `7` / `T` | `RT` / R2 | Vault | Razor-low legs-first speed hurdle skimming under low stone lintels at full pace |

---

## Build & Verify

```bash
# Install dependencies (three, esbuild)
npm install

# Validate all 3D chapters (0 backflip, flush placement, low lintel check & parkour BFS reachability)
npm run validate:levels

# Build GitHub Pages bundle (assets/bundle.js + assets/styles.css) and 100% offline dist/babuino-creed-3d.html
node scripts/build.js

# Run automated Node verification (20 checks)
node tests/verify.mjs
```
