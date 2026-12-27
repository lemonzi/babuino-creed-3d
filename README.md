# Creed of the Canopy 3D: Babuino

A true **3D Three.js WebGL** **Assassin's Creed × Jungle Parkour** platformer starring an articulated hooded **Babuino Assassin** traversing sunlit ancient Mayan/Khmer temples, misty emerald aqueducts, and a torchlit crimson sanctum using **8 signature 3D parkour moves** — with dual 3D cameras, real-time Verlet cloth cape/sashes, Eagle Vision shader/emissive swap, procedural Web Audio, and a landscape-first multi-touch mobile control deck.

- **Play Live (3D Edition):** [https://lemonzi.github.io/babuino-creed-3d/](https://lemonzi.github.io/babuino-creed-3d/)
- **2D Original Edition:** [https://lemonzi.github.io/babuino-creed/](https://lemonzi.github.io/babuino-creed/)

---

## Features

- **Sculptural 3D Babuino Assassin**: Multi-part Three.js baboon character with elongated dog-like baboon muzzle, cheek tufts, shoulder mane, articulated limbs, 6-segment tail, pointed ivory Eagle-Beak Assassin hood with crimson lining & gold trim, and real-time 3D Verlet silk cape and twin crimson waist sashes.
- **8 Unmistakably Distinct 3D Parkour Moves**: Every move pair features contrasting 3D silhouettes, rotation axes, posture choreography, and true 3D motion-trail ribbons (including a twin cyan-gold DNA helix ribbon for **Cork**).
- **Dual 3D Camera Modes (`Tab`)**:
  - **3D Chase Camera**: Dynamic over-the-shoulder Assassin perspective with speed-reactive FOV, vault framing, and smooth left-mouse-drag orbit.
  - **3D Side Diorama**: Classic side-scrolling 3D profile framing with depth parallax for precision platforming.
- **3 Handcrafted 3D Jungle Temple Sequences**:
  - **Sequence I — Dawn of the Canopy**: Golden sunrise Mayan terraces, stepped sandstone temples, Ceiba rainforest canopy, and diegetic vault lanes introducing all 8 moves.
  - **Sequence II — Emerald Aqueduct**: Misty jade canyon, arched stone aqueducts, cascading waterfalls, and multi-tier shortcuts.
  - **Sequence III — Crimson Eagle Sanctum**: Torchlit twilight sanctuary with flickering braziers, tight Thief corridors, and a soaring Viewpoint spire.
- **Real-Time 3D Eagle Vision (`E`)**: Smoothly shifts lighting, fog, and world emissives into Animus cobalt-indigo — illuminating vaults in molten gold, climbable ledges in electric cyan, hazards in crimson, and relics/viewpoints in white-gold.
- **360° Viewpoint Synchronization & Leap of Faith (`F`)**: Perch atop each sequence's Eagle Beam, orbit 360° while white doves scatter across the canopy, and dive head-first into the hay bed below.
- **Landscape-First Handheld Multi-Touch Controls**: Virtual 360° bottom-left analog joystick (independent pointer tracking) paired with a bottom-right Jump / Smart Vault / Sync cluster and compact `4×2` 8-move pad so moving and executing parkour tricks simultaneously never drops inputs, plus a clean portrait rotate prompt.
- **Zero External Network Dependencies**: Bundles Three.js + all first-party modules into both GitHub Pages assets (`assets/bundle.js`, `assets/styles.css`) and a 100% offline single-file HTML build (`dist/babuino-creed-3d.html`).

---

## Controls & 8 Signature 3D Parkour Moves

### Core Controls
| Action | Keys / Input |
| :--- | :--- |
| Move in 3D (Forward / Back / Left / Right) | `W` `A` `S` `D` or Arrow Keys (or Left 360° Analog Joystick on touch) |
| Orbit 3D Chase Camera | Left-Mouse Drag |
| Toggle 3D Chase / Side Diorama Camera | `Tab` |
| Jump / Wall-Kick / Ledge Mantle | `Space` |
| Smart Contextual Vault | `Shift` or `V` |
| Eagle Vision | `E` |
| Synchronize at Eagle Viewpoint | `F` |
| Pause / 8-Move Codex | `P` or `Esc` |
| Mute Audio | `M` |
| Quick Restart | `Backspace` |

### The 8 Parkour Moves
| # | Move | Keys | Category | 3D Biomechanics & Role |
| :-: | :--- | :---: | :---: | :--- |
| 1 | **Backflip** (*Shadow Ascent*) | `1` / `Q` | Flip | High vertical tucked backward pitch (`+2π`) to reach overhanging temple ledges |
| 2 | **Front Flip** (*Crimson Roll*) | `2` / `Z` | Flip | Tight forward cannonball somersault (`-2π`) with momentum-preserving landing roll |
| 3 | **Side Flip** (*Canopy Barrel*) | `3` / `X` | Flip | Lateral 3D Z-axis barrel-roll (`±2π`) turned sideways with knees hugged tight |
| 4 | **Kong Vault** (*Primate Surge*) | `4` / `K` | Vault | Head-first horizontal Superman dive planting both hands forward into an explosive chasm launch |
| 5 | **Reverse Vault** (*Whirlwind Feint*) | `5` / `R` | Vault | Hand-planted `360°` vertical-axis yaw pirouette with sweeping high flair legs onto upper tiers |
| 6 | **Gainer** (*Moon-Kick Arc*) | `6` / `G` | Trick | Zero-hand-plant forward-traveling wide arched backbend moon-kick with lead leg kicking skyward |
| 7 | **Cork** (*Animus Helix*) | `7` / `C` | Trick | Long fully-extended off-axis layout with arms crossed tight spinning `360°` longitudinally + twin cyan-gold DNA helix |
| 8 | **Thief Vault** (*Phantom Stride*) | `8` / `T` | Vault | Feet-first reclined hurdle posture with both legs extended ahead and a trailing single-hand hip tap |

> **Perfect Vault Bonus**: Trigger **Kong**, **Reverse**, or **Thief** (or press `Shift`/`V` Smart Vault) when approaching any carved vault altar to anchor onto the obstacle for boosted 3D launch velocity, trail burst, and bonus Sync points.

---

## Build & Verify

```bash
# Install dependencies (three, esbuild)
npm install

# Validate all 3D sequences (flush placement & 3D BFS reachability)
npm run validate:levels

# Build GitHub Pages bundle (assets/bundle.js + assets/styles.css) and 100% offline dist/babuino-creed-3d.html
node scripts/build.js

# Run automated Node verification (syntax, levels, all 8 moves, vault bonuses, dual cameras, Eagle Vision, Leap of Faith, joystick, bundle checks)
node tests/verify.mjs
```

Serve the repository root over any local static HTTP server to run `index.html`, or open `dist/babuino-creed-3d.html` directly offline in any WebGL-capable browser.
