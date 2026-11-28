#!/usr/bin/env node
/**
 * Non-destructive voice FX processor for Xero12MinutesAR & Xero12MinutesEN.
 * Keeps the narrator 100% clean and untouched, while applying a realistic
 * radio-earpiece bandpass EQ strictly on Reem's `viaEarpiece` lines (and a
 * tiny distant-earpiece EQ strictly on her floor-threshold shout in X14).
 *
 * Original master MP3s in public/assets/aistudio/ are NEVER modified.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ASSETS = path.join(ROOT, 'public/assets/aistudio');

const JOBS = [
  {
    name: 'Xero12MinutesAR',
    input: path.join(ASSETS, 'Could_You_Survive_12_Minutes_in_Each_of_These_ar_cfb233cf.mp3'),
    output: path.join(ASSETS, 'xero12_ar_voiced.mp3'),
    // Verified via ffmpeg silencedetect + full listening: ONLY Reem's earpiece lines!
    earpieceSegments: [
      { start: 13.44, end: 15.22, mode: 'earpiece' }, // "إذا تبي رأيي، اللون ما يستاهل"
      { start: 58.83, end: 61.91, mode: 'earpiece' }, // "يفتح بعد ١٢ دقيقة، ويجلس مفتوح ١٠ ثواني"
      { start: 65.75, end: 68.74, mode: 'earpiece' }, // "من ورا بس فيه إعلان عن مطعم المتحف. خلنا ما نجرب"
      { start: 106.35, end: 108.42, mode: 'earpiece' }, // "الكاميرا في سماعتك. إذا بتطالع رجلك أنا بعد بطالع رجلك"
      { start: 120.20, end: 122.26, mode: 'earpiece' }, // "وقف شوي. وش أسمع معك؟"
      { start: 155.20, end: 156.13, mode: 'earpiece' }, // "شايف اللي يشرب عند النهر؟"
      { start: 158.15, end: 159.15, mode: 'earpiece' }, // "أقصد اللي على اليمين"
      { start: 319.23, end: 320.60, mode: 'floor' }, // "ادخل يا حمار!" (tiny distant floor earpiece!)
    ],
  },
  {
    name: 'Xero12MinutesEN',
    input: path.join(ASSETS, 'Could_You_Survive_12_Minutes_in_Each_of_These_68bfe67d.mp3'),
    output: path.join(ASSETS, 'xero12_en_voiced.mp3'),
    earpieceSegments: [
      { start: 15.04, end: 17.51, mode: 'earpiece' }, // "Honestly? I never liked that color on you anyway."
      { start: 69.86, end: 72.99, mode: 'earpiece' }, // "Opens in twelve minutes. Stays open for ten seconds."
      { start: 76.61, end: 79.76, mode: 'earpiece' }, // "Well, the museum café does soup. Let's try to catch it."
      { start: 120.59, end: 124.38, mode: 'earpiece' }, // "The camera's on your earpiece..."
      { start: 134.49, end: 135.95, mode: 'earpiece' }, // "Hang on. What's that sound?"
      { start: 181.81, end: 183.84, mode: 'earpiece' }, // "See the one getting a drink?"
      { start: 185.97, end: 186.68, mode: 'earpiece' }, // "Look to your right."
      { start: 366.73, end: 368.06, mode: 'floor' }, // "Get IN, you idiot!" (tiny distant floor earpiece!)
    ],
  },
];

function probeDuration(filePath) {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath],
    { encoding: 'utf8' },
  ).trim();
  return parseFloat(out);
}

function buildTrack(job) {
  if (!fs.existsSync(job.input)) {
    throw new Error(`Missing source audio: ${job.input}`);
  }
  const dur = probeDuration(job.input);
  const segs = [...job.earpieceSegments].sort((a, b) => a.start - b.start);

  // Build exact contiguous timeline slices so total duration is preserved to the millisecond.
  const slices = [];
  let cursor = 0;
  for (const s of segs) {
    if (s.start > cursor) {
      slices.push({ start: cursor, end: s.start, mode: 'dry' });
    }
    slices.push({ start: s.start, end: s.end, mode: s.mode });
    cursor = s.end;
  }
  if (cursor < dur) {
    slices.push({ start: cursor, end: dur, mode: 'dry' });
  }

  const filters = [];
  const concatInputs = [];
  slices.forEach((sl, idx) => {
    const label = `s${idx}`;
    const trim = `atrim=start=${sl.start.toFixed(3)}:end=${sl.end.toFixed(3)},asetpts=PTS-STARTPTS`;
    if (sl.mode === 'dry') {
      filters.push(`[0:a]${trim}[${label}]`);
    } else if (sl.mode === 'earpiece') {
      filters.push(
        `[0:a]${trim},highpass=f=520,lowpass=f=2650,equalizer=f=1500:t=q:w=1.4:g=4.5,acompressor=threshold=-20dB:ratio=3:attack=5:release=60,volume=1.10[${label}]`,
      );
    } else {
      // Tiny furious voice coming from the dropped earpiece near Hero's bare foot!
      filters.push(
        `[0:a]${trim},highpass=f=760,lowpass=f=2450,equalizer=f=1850:t=q:w=1.5:g=5.5,acompressor=threshold=-22dB:ratio=3.5:attack=4:release=50,volume=0.92[${label}]`,
      );
    }
    concatInputs.push(`[${label}]`);
  });

  filters.push(`${concatInputs.join('')}concat=n=${slices.length}:v=0:a=1[out]`);

  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i',
      job.input,
      '-filter_complex',
      filters.join(';'),
      '-map',
      '[out]',
      '-c:a',
      'libmp3lame',
      '-b:a',
      '128k',
      '-ar',
      '44100',
      job.output,
    ],
    { stdio: 'pipe' },
  );

  const outDur = probeDuration(job.output);
  console.log(
    `[OK] ${job.name}: ${path.basename(job.output)} (${outDur.toFixed(2)}s vs src ${dur.toFixed(2)}s, ${segs.length} earpiece cues)`,
  );
}

for (const job of JOBS) {
  buildTrack(job);
}
