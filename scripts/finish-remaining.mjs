#!/usr/bin/env node
/**
 * Finish remaining Vietnamese translations using offline dict + MyMemory (sequential).
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATASET_PATH = path.resolve(ROOT, 'public/dataset/data/exercises.json');
const PHRASE_CACHE_PATH = path.resolve(ROOT, 'generated/phrase-cache.json');
const DICT_PATH = path.resolve(__dirname, 'fitness-dict-vi.json');

const DELAY_MS = Number(process.env.TRANSLATE_DELAY_MS || 1500);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const PHRASE_MAP = JSON.parse(await fs.readFile(DICT_PATH, 'utf8'));

function hasVietnamese(text) {
  return /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i.test(text);
}

function translateOffline(text) {
  let result = text;
  const sorted = Object.keys(PHRASE_MAP).sort((a, b) => b.length - a.length);
  for (const en of sorted) {
    result = result.replace(new RegExp(en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), PHRASE_MAP[en]);
  }
  return result;
}

async function translateMyMemory(text, attempt = 0) {
  const url = new URL('https://api.mymemory.translated.net/get');
  url.searchParams.set('q', text.slice(0, 480));
  url.searchParams.set('langpair', 'en|vi');
  const response = await fetch(url);
  if (response.status === 429) {
    if (attempt >= 8) throw new Error('rate limit');
    await sleep(12000 * (attempt + 1));
    return translateMyMemory(text, attempt + 1);
  }
  const data = await response.json();
  if (data.responseStatus !== 200) {
    if (attempt < 5) {
      await sleep(5000 * (attempt + 1));
      return translateMyMemory(text, attempt + 1);
    }
    throw new Error(data.responseDetails || 'failed');
  }
  return data.responseData.translatedText;
}

async function translatePhrase(text, cache, bucket) {
  if (hasVietnamese(cache[bucket][text]) && cache[bucket][text] !== text) return false;

  let vi = translateOffline(text);
  if (!hasVietnamese(vi) || vi.trim() === text.trim()) {
    vi = await translateMyMemory(text);
    await sleep(DELAY_MS);
  }

  if (hasVietnamese(vi) && vi.trim() !== text.trim()) {
    cache[bucket][text] = vi;
    return true;
  }
  return false;
}

async function main() {
  const exercises = JSON.parse(await fs.readFile(DATASET_PATH, 'utf8'));
  const cache = JSON.parse(await fs.readFile(PHRASE_CACHE_PATH, 'utf8'));

  const names = [...new Set(exercises.map((e) => e.name))];
  const steps = [...new Set(exercises.flatMap((e) => e.instruction_steps?.en || []))];

  const pendingNames = names.filter((n) => !hasVietnamese(cache.names[n]) || cache.names[n] === n);
  const pendingSteps = steps.filter((s) => !hasVietnamese(cache.steps[s]) || cache.steps[s] === s);

  console.log(`Pending: ${pendingNames.length} names, ${pendingSteps.length} steps`);

  let done = 0;
  for (const name of pendingNames) {
    if (await translatePhrase(name, cache, 'names')) done += 1;
    if (done % 10 === 0) {
      console.log(`Names ${done}/${pendingNames.length}`);
      await fs.writeFile(PHRASE_CACHE_PATH, JSON.stringify(cache, null, 2));
    }
  }
  await fs.writeFile(PHRASE_CACHE_PATH, JSON.stringify(cache, null, 2));
  console.log(`Names done: ${done}/${pendingNames.length}`);

  done = 0;
  for (const step of pendingSteps) {
    if (await translatePhrase(step, cache, 'steps')) done += 1;
    if (done % 25 === 0) {
      console.log(`Steps ${done}/${pendingSteps.length}`);
      await fs.writeFile(PHRASE_CACHE_PATH, JSON.stringify(cache, null, 2));
    }
  }

  await fs.writeFile(PHRASE_CACHE_PATH, JSON.stringify(cache, null, 2));
  console.log(`Steps done: ${done}/${pendingSteps.length}`);
  console.log(`Cache total: ${Object.keys(cache.names).length} names, ${Object.keys(cache.steps).length} steps`);
}

main().catch((e) => { console.error(e); process.exit(1); });
