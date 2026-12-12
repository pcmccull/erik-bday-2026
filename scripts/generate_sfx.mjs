import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_DIR = path.join(ROOT_DIR, 'public', 'assets', 'sfx');
const ENDPOINT = 'https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128';

const SFX_DEFINITIONS = [
  {
    id: 'punch',
    duration_seconds: 0.7,
    text: 'Short punchy heavy metal electric guitar riff, fast high-gain palm-muted thrash power chord chug-chug-chug E minor stab, solo distorted electric guitar only, no drums',
  },
  {
    id: 'kick',
    duration_seconds: 0.8,
    text: 'Aggressive heavy metal electric guitar riff, crunchy distorted drop-D galloping thrash metal power chord hit with screaming pinch harmonic accent, solo electric guitar only, no drums',
  },
  {
    id: 'guitar_swing',
    duration_seconds: 1.0,
    text: 'Blistering thrash metal electric guitar riff, raging high-gain distorted power chord slash into fast shred slide and squealing harmonic, solo electric guitar only, no drums',
  },
  {
    id: 'block',
    duration_seconds: 0.6,
    text: 'Heavy metal drum hit, punchy thunderous snare drum crack layered with deep double-kick bass drum slam, tight heavy metal drum kit only, no guitar',
  },
  {
    id: 'perfect_block',
    duration_seconds: 0.9,
    text: 'Explosive heavy metal drum fill accent, booming double-kick bass drum thunder with razor-sharp snare crack and crashing china cymbal splash, heavy metal drum kit only, no guitar',
  },
  {
    id: 'hurt',
    duration_seconds: 0.6,
    text: 'Gritty heavy metal impact crunch with low distorted detuned guitar bend down and muffled body thud',
  },
  {
    id: 'jump',
    duration_seconds: 0.5,
    text: 'Quick energetic whoosh with a fast ascending thrash metal electric guitar slide up the fretboard',
  },
  {
    id: 'metal_full',
    duration_seconds: 1.2,
    text: 'Electrifying heavy metal power-up surge, screaming distorted guitar dive-bomb harmonic rising into a triumphant crashing power chord and cymbal swell',
  },
  {
    id: 'special_symphony',
    duration_seconds: 1.8,
    text: 'Massive thrash metal symphony of destruction blast, thunderous low E distorted power chord shockwave with roaring guitar amp feedback and double-bass drum roll',
  },
  {
    id: 'special_fury',
    duration_seconds: 1.2,
    text: 'Blistering thrash metal headbanger fury rush, rapid palm-muted distorted guitar tremolo shred with fiery whoosh and aggressive snare barrage',
  },
  {
    id: 'special_rust',
    duration_seconds: 1.4,
    text: 'Radioactive heavy metal industrial zap, screeching high-gain guitar dive-bomb into crackling electric distortion and heavy metallic resonance',
  },
  {
    id: 'special_tornado',
    duration_seconds: 1.5,
    text: 'Whirling tornado of souls heavy metal guitar solo sweep arpeggio with roaring wind vortex and screaming overdrive distortion',
  },
  {
    id: 'special_holy_wars',
    duration_seconds: 2.2,
    text: 'Epic thrash metal ultimate attack explosion, blazing fast distorted guitar shred climax colliding with thunderous double-kick drum blast and massive arena crash',
  },
  {
    id: 'explosion',
    duration_seconds: 1.2,
    text: 'Pyrotechnic heavy metal concert stage explosion boom with sub-bass shockwave, metallic debris crunch, and distorted guitar feedback tail',
  },
  {
    id: 'laser',
    duration_seconds: 0.8,
    text: 'Aggressive sci-fi heavy metal laser beam sweep fused with screaming high-gain electric guitar harmonic feedback',
  },
  {
    id: 'crowd_cheer',
    duration_seconds: 2.2,
    text: 'Roaring heavy metal stadium concert crowd cheering wildly with triumphant distorted electric guitar power chord ring-out and crash cymbal',
  },
  {
    id: 'ui_click',
    duration_seconds: 0.5,
    text: 'Crisp metallic heavy metal guitar pick snap and tight palm-muted electric guitar mute click for arcade menu selection',
  },
  {
    id: 'countdown_tick',
    duration_seconds: 0.5,
    text: 'Punchy heavy metal drumstick count-off click layered with a tight palm-muted distorted guitar chug',
  },
  {
    id: 'countdown_go',
    duration_seconds: 1.0,
    text: 'Explosive thrash metal fight start sting, massive distorted E minor power chord hit with china cymbal crash and aggressive amp roar',
  },
];

function loadApiKey() {
  if (process.env.ELEVENLABS_API_KEY?.trim()) {
    return process.env.ELEVENLABS_API_KEY.trim();
  }

  for (const envFile of ['.env', '.env.local']) {
    const envPath = path.join(ROOT_DIR, envFile);
    if (!fs.existsSync(envPath)) continue;
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eqIdx = line.indexOf('=');
      if (eqIdx === -1) continue;
      const key = line.slice(0, eqIdx).trim();
      if (key !== 'ELEVENLABS_API_KEY') continue;
      let val = line.slice(eqIdx + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1).trim();
      }
      if (val) return val;
    }
  }

  return null;
}

async function generateSfx(apiKey, entry) {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text: entry.text,
      duration_seconds: entry.duration_seconds,
      prompt_influence: 0.5,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`HTTP ${response.status} ${response.statusText}: ${errText}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

async function main() {
  const apiKey = loadApiKey();
  if (!apiKey) {
    console.error('Error: ELEVENLABS_API_KEY not found in environment or .env/.env.local.');
    process.exit(1);
  }

  const args = process.argv.slice(2);
  const force = args.includes('--force');
  const requestedIds = args.filter((a) => !a.startsWith('--'));

  const validIds = new Set(SFX_DEFINITIONS.map((d) => d.id));
  for (const id of requestedIds) {
    if (!validIds.has(id)) {
      console.error(`Error: Unknown SFX id "${id}".`);
      process.exit(1);
    }
  }

  const targets =
    requestedIds.length > 0
      ? SFX_DEFINITIONS.filter((d) => requestedIds.includes(d.id))
      : SFX_DEFINITIONS;

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  let generated = 0;
  let skipped = 0;

  for (let i = 0; i < targets.length; i++) {
    const entry = targets[i];
    const outPath = path.join(OUTPUT_DIR, `${entry.id}.mp3`);
    if (!force && fs.existsSync(outPath) && fs.statSync(outPath).size > 1024) {
      console.log(`[${i + 1}/${targets.length}] Skipping ${entry.id}.mp3 (already exists)`);
      skipped++;
      continue;
    }

    console.log(`[${i + 1}/${targets.length}] Generating ${entry.id}.mp3 (${entry.duration_seconds}s)...`);
    const audioBuf = await generateSfx(apiKey, entry);
    if (audioBuf.length <= 1024) {
      throw new Error(`Generated audio for ${entry.id} is unexpectedly small (${audioBuf.length} bytes).`);
    }
    fs.writeFileSync(outPath, audioBuf);
    console.log(`  Saved ${entry.id}.mp3 (${audioBuf.length} bytes)`);
    generated++;
  }

  console.log(`Done. Generated: ${generated}, Skipped: ${skipped}, Total targets: ${targets.length}`);
}

main().catch((err) => {
  console.error('SFX generation failed:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
