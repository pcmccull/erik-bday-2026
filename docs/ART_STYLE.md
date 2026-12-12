# Art Style Guide — Erik's Symphony of Destruction

## Visual Identity
- **Genre Inspiration**: 1990s arcade fighting games (Streets of Rage / Street Fighter Alpha / Guilty Gear pixel era) fused with 1980s–1990s thrash metal album cover art.
- **Virtual Resolution**: `1280 × 720` (16:9), integer/crisp pixel-art scaling (`pixelArt: true`, `roundPixels: true`).
- **Color Palette**:
  - **Charcoal & Steel**: `#08080c`, `#14141f`, `#232535`, `#474c64`, `#8e97b2`, `#d5dce8`
  - **Fiery Thrash Reds & Oranges**: `#5c0d0d`, `#a81818`, `#e63926`, `#ff7a1a`, `#ffd147`
  - **Radioactive Greens**: `#103b1c`, `#1f7a32`, `#39d353`, `#a8ff5c`
  - **Electric Blues & Purples**: `#18204d`, `#3a5bff`, `#6be6ff`, `#b84dff`
  - **Erik's Signature Tartan**: Deep crimson `#8c1616`, forest green `#123a22`, gold/navy pinstripe accents `#d9a834` / `#18264f`.

## Main Character: Erik
- **Head/Likeness**: Messy golden-blond hair, friendly wide grin, rosy cheeks, slight chin patch, confident heavy-metal arcade hero proportions.
- **Metal-Meets-Irish-Kilt Outfit**:
  - Black studded heavy metal vest / cutoff thrash T-shirt
  - Spiked black leather wristbands
  - Battle-ready red-and-dark-green plaid tartan kilt with studded black leather belt and white/silver-cantle sporran with chain and three tassels
  - Heavy black combat boots
  - Angular red-and-black electric guitar (slung or wielded as a weapon)

## Sprite Sheet Standards
- **Erik**: `128 × 128` px per frame, consistent foot baseline (`y = 122`), centered horizontally (`x = 64`), facing right by default.
- **Bosses**: `128 × 128` or `160 × 160` px per frame, consistent foot baseline, facing right by default (flipped in-engine when facing left).
- **Chroma Key**: All generated character/UI sheets are generated against solid `#FF00FF` magenta and processed via `scripts/process_assets.py` into clean RGBA transparent PNGs with anti-spill edge cleanup.
- **No Placeholders**: Zero stick figures, emoji, or unstyled geometric blocks in final production assets.
