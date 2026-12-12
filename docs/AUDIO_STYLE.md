# Audio Style Guide — Erik's Symphony of Destruction

## Architecture
- **Music**: Loops `public/assets/music/Cleats_in_the_Dirt.mp3` (copied from `docs/Cleats_in_the_Dirt.mp3`) via `HTMLAudioElement` in `AudioManager`, playing seamlessly across menus and levels.
- **SFX Engine**: 19 thrash/heavy metal `.mp3` sound effects in `public/assets/sfx/` generated via ElevenLabs (`npm run sfx:generate`) and played via Web Audio `AudioBufferSourceNode` in `AudioManager`, with procedural `SfxGenerator` as an automatic fallback.
- **Autoplay Compliance**: Audio playback and `AudioContext` unlock on the first user pointer or keyboard interaction.
- **Volume Controls**: Independent `musicVolume` (0–1) and `sfxVolume` (0–1) persisted in `localStorage`.

## Original Thrash Metal Music Tracks (7 Tracks)
1. **`title`**: Driving mid-tempo heavy metal anthem in E minor (138 BPM) with chugging palm-muted power chords, double-kick groove, and soaring lead harmonies.
2. **`level_1` (Killing Is My Business)**: Fast punk-infused thrash riff (168 BPM) in E Phrygian with aggressive snare & kick drive.
3. **`level_2` (Peace Sells)**: Groovy syncopated bassline & crunching mid-tempo riff (144 BPM) in A minor.
4. **`level_3` (Rust in Peace)**: Technical chromatic thrash riff (176 BPM) in F# minor with rapid double-bass triplets.
5. **`level_4` (Countdown to Extinction)**: Industrial heavy stomp (132 BPM) in D minor with menacing synth-bass & metallic hits.
6. **`level_5` (The Final Shred)**: Relentless 188 BPM boss thrash symphony in E minor with shred lead arpeggios and dramatic breakdowns.
7. **`final_victory`**: Triumphant stadium-metal victory guitar solo over soaring power-chord progression.

## Sound Effects & Announcer
- **Combat SFX**: Punch thud, heavy kick snap, guitar-body crunch, metallic block clang, perfect-block harmonic chime, hurt grunt, knockdown thud, jump whoosh.
- **Special & Boss SFX**: Guitar feedback squeal, power-chord blast, soundwave boom, flame whoosh, radioactive zap, whirlwind roar, laser sweep, explosion, crowd cheer.
- **Arcade Announcer**: Fight Night ring-announcer voice clips (`public/assets/announcer/*.mp3`, generated via ElevenLabs TTS `npm run announcer:generate`) loudness-normalized and routed through a Web Audio Stadium PA EQ (110 Hz high-pass + 2.8 kHz presence boost) and Arena Reverb chain (`ConvolverNode`), with Web Speech Synthesis as an automatic fallback.
