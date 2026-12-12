# Erik's Symphony of Destruction

**One Man. One Guitar. Total Destruction.**

A browser-based 2D retro arcade fighting game built with TypeScript, Phaser 3, Vite, and Web Audio. Battle five metal-hating bosses across five arenas to defeat the Metal Tyrant and restore heavy metal to the world!

## Controls

| Action | Keyboard | Mobile |
|---|---|---|
| Move Left / Right | `A` / `D` or `Left` / `Right` | On-screen D-pad Left / Right |
| Jump | `W` or `Up` | Jump button |
| Attack (3-hit combo) | `J` | Attack button |
| Block | `K` | Block button |
| Special Attack | `L` | Special button (glows at 100% Metal Meter) |
| Pause | `Escape` | Pause button |

## Development

```bash
npm install
npm run dev
```

## Testing

```bash
npm run typecheck
npm test
npm run test:e2e
```

## Production Build & Static Deployment

```bash
npm run build
```

The static site is emitted to `dist/` with relative asset paths (`base: './'`) and requires no backend server. Preview locally with:

```bash
npm run preview
```
