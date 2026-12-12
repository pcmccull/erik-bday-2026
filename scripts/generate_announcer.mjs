import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_DIR = path.join(ROOT_DIR, 'public', 'assets', 'announcer');
const DEFAULT_VOICE_ID = 'DduhIyyKkOosbP8VefhP';

const ANNOUNCER_LINES = [
  {
    id: 'prepare_to_thrash',
    text: 'ARE YOU READY?! PREPARE... TO... THRASH!',
  },
  {
    id: 'fight',
    text: 'FIIIIGHT!',
  },
  {
    id: 'metal_power',
    text: 'MEEETAL POWEEER!',
  },
  {
    id: 'total_destruction',
    text: 'KNOCKOUT! TOTAL... DESTRUCTION!',
  },
  {
    id: 'erik_wins',
    text: 'AND STILL THE HEAVY METAL CHAMPION... ERIK WINS! HAPPY BIRTHDAY, ERIK!',
  },
  {
    id: 'final_victory',
    text: 'THE UNDISPUTED CHAMPION OF THE WORLD! HAPPY BIRTHDAY, ERIK! THE WORLD IS METAL AGAIN!',
  },
  {
    id: 'nice_riff',
    text: 'NICE RIFF!',
  },
  {
    id: 'thrash_combo',
    text: 'THRASH COMBO!',
  },
  {
    id: 'happy_birthday_erik',
    text: 'HAPPY BIRTHDAY, ERIC!',
  },
  {
    id: 'not_metal_enough',
    text: 'NOT METAL ENOUGH!',
  },
];

function loadEnvVar(name) {
  if (process.env[name]?.trim()) {
    return process.env[name].trim();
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
      if (key !== name) continue;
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

async function generateLine(apiKey, voiceId, entry) {
  const endpoint = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(
    voiceId
  )}?output_format=mp3_44100_128`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text: entry.text,
      model_id: 'eleven_multilingual_v2',
      voice_settings: {
        stability: 0.3,
        similarity_boost: 0.78,
        style: 0.85,
        use_speaker_boost: true,
      },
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
  const apiKey = loadEnvVar('ELEVENLABS_API_KEY');
  if (!apiKey) {
    console.error('Error: ELEVENLABS_API_KEY not found in environment or .env/.env.local.');
    process.exit(1);
  }

  const voiceId = loadEnvVar('ELEVENLABS_ANNOUNCER_VOICE_ID') || DEFAULT_VOICE_ID;

  const args = process.argv.slice(2);
  const force = args.includes('--force');
  const requestedIds = args.filter((a) => !a.startsWith('--'));

  const validIds = new Set(ANNOUNCER_LINES.map((d) => d.id));
  for (const id of requestedIds) {
    if (!validIds.has(id)) {
      console.error(`Error: Unknown announcer clip id "${id}".`);
      process.exit(1);
    }
  }

  const targets =
    requestedIds.length > 0
      ? ANNOUNCER_LINES.filter((d) => requestedIds.includes(d.id))
      : ANNOUNCER_LINES;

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

    console.log(`[${i + 1}/${targets.length}] Generating ${entry.id}.mp3...`);
    const audioBuf = await generateLine(apiKey, voiceId, entry);
    if (audioBuf.length <= 1024) {
      throw new Error(
        `Generated audio for ${entry.id} is unexpectedly small (${audioBuf.length} bytes).`
      );
    }
    fs.writeFileSync(outPath, audioBuf);
    console.log(`  Saved ${entry.id}.mp3 (${audioBuf.length} bytes)`);
    generated++;
  }

  console.log(
    `Done. Generated: ${generated}, Skipped: ${skipped}, Total targets: ${targets.length}`
  );
}

main().catch((err) => {
  console.error('Announcer generation failed:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
