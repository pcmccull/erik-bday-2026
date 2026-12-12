# Asset Manifest — Erik's Symphony of Destruction

All production assets live under `public/assets/` and are processed via `scripts/process_assets.py` and `scripts/generate_backgrounds.py`.

## Characters (`public/assets/characters/`)
| File | Dimensions | Source / Method | Status |
|---|---|---|---|
| `erik_portrait.png` | 256×256 | `image-generator` (from blonde headshot ref) | Complete |
| `erik_title.png` | 355×540 | `image-generator` (headshot + tartan kilt ref) + chroma-keyed | Complete |
| `erik_sheet.png` | 640×512 (5×4 grid, 128×128 frames) | `image-generator` (20 poses) + chroma-keyed & foot-aligned | Complete |

## Enemies (`public/assets/enemies/`)
| File | Dimensions | Source / Method | Status |
|---|---|---|---|
| `bouncer_portrait.png` | 256×256 | Extracted & upscaled from `bouncer_sheet.png` pose 0 | Complete |
| `bouncer_sheet.png` | 512×384 (4×3 grid, 128×128 frames) | `image-generator` + chroma-keyed & aligned | Complete |
| `overlord_portrait.png` | 256×256 | Extracted & upscaled from `overlord_sheet.png` pose 0 | Complete |
| `overlord_sheet.png` | 512×384 (4×3 grid, 128×128 frames) | `image-generator` + chroma-keyed & aligned | Complete |
| `reaper_portrait.png` | 256×256 | Extracted & upscaled from `reaper_sheet.png` pose 0 | Complete |
| `reaper_sheet.png` | 512×384 (4×3 grid, 128×128 frames) | `image-generator` + chroma-keyed & aligned | Complete |
| `doomsday_portrait.png` | 256×256 | Extracted & upscaled from `doomsday_sheet.png` pose 0 | Complete |
| `doomsday_sheet.png` | 640×480 (4×3 grid, 160×160 frames) | `image-generator` + chroma-keyed & aligned | Complete |
| `tyrant_portrait.png` | 256×256 | `image-generator` | Complete |
| `tyrant_sheet.png` | 640×480 (4×3 grid, 160×160 frames) | `image-generator` + chroma-keyed & aligned | Complete |

## Backgrounds (`public/assets/backgrounds/`)
| File | Dimensions | Source / Method | Status |
|---|---|---|---|
| `bg_title.png` | 1280×720 | `scripts/generate_backgrounds.py` (retro pixel-art) | Complete |
| `bg_level1_alley.png` | 1280×720 | `scripts/generate_backgrounds.py` (retro pixel-art) | Complete |
| `bg_level2_city.png` | 1280×720 | `scripts/generate_backgrounds.py` (retro pixel-art) | Complete |
| `bg_level3_toxic.png` | 1280×720 | `scripts/generate_backgrounds.py` (retro pixel-art) | Complete |
| `bg_level4_fortress.png` | 1280×720 | `scripts/generate_backgrounds.py` (retro pixel-art) | Complete |
| `bg_level5_stage.png` | 1280×720 | `scripts/generate_backgrounds.py` (retro pixel-art) | Complete |
| `bg_final_victory.png` | 1280×720 | `scripts/generate_backgrounds.py` (retro pixel-art) | Complete |

## UI & Effects (`public/assets/ui/`, `public/assets/effects/`)
| File | Dimensions | Source / Method | Status |
|---|---|---|---|
| `title_logo.png` | 860×264 | `image-generator` + chroma-keyed | Complete |
| `fx_spark.png`, `fx_flame.png`, `fx_toxic_orb.png`, `fx_soundwave.png`, `fx_paperwork.png`, `fx_energy_blast.png` | 16–96px | `scripts/process_assets.py` | Complete |

## Music (`public/assets/music/`)
| File | Size | Source / Method | Status |
|---|---|---|---|
| `Cleats_in_the_Dirt.mp3` | 4.28 MB | Copied from `docs/Cleats_in_the_Dirt.mp3` | Complete |
