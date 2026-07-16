#!/usr/bin/env node
/**
 * Two-pass step translator: offline dictionary first, then MyMemory API for remainder.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { translate as googleTranslate } from '@vitalets/google-translate-api';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATASET_PATH = path.resolve(ROOT, 'public/dataset/data/exercises.json');
const PHRASE_CACHE_PATH = path.resolve(ROOT, 'generated/phrase-cache.json');
const DICT_PATH = path.resolve(__dirname, 'fitness-dict-vi.json');
const OUTPUT_PATH = path.resolve(ROOT, 'generated/exercises.vi-overlay.json');

const DELAY_MS = Number(process.env.TRANSLATE_DELAY_MS || 800);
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

async function translateGoogle(text, attempt = 0) {
  try {
    const result = await googleTranslate(text, { from: 'en', to: 'vi' });
    return result.text;
  } catch (error) {
    if (attempt >= 6) throw error;
    await sleep(10000 * (attempt + 1));
    return translateGoogle(text, attempt + 1);
  }
}

async function translateMyMemory(text, attempt = 0) {
  const url = new URL('https://api.mymemory.translated.net/get');
  url.searchParams.set('q', text.slice(0, 480));
  url.searchParams.set('langpair', 'en|vi');
  const response = await fetch(url);
  if (response.status === 429) {
    if (attempt >= 6) throw new Error('rate limit');
    await sleep(10000 * (attempt + 1));
    return translateMyMemory(text, attempt + 1);
  }
  const data = await response.json();
  if (data.responseStatus !== 200) throw new Error(data.responseDetails || 'failed');
  return data.responseData.translatedText;
}

function buildOverlay(exercises, cache) {
  const overlay = {};
  for (const exercise of exercises) {
    const stepsEn = exercise.instruction_steps?.en || [];
    const steps_vi = stepsEn.map((step) => cache.steps[step] || step);
    const nameVi = cache.names[exercise.name];
    overlay[exercise.id] = {
      name_vi: nameVi && nameVi !== exercise.name ? nameVi : exercise.name,
      steps_vi,
      instructions_vi: steps_vi.join(' '),
    };
  }
  return overlay;
}

async function main() {
  const exercises = JSON.parse(await fs.readFile(DATASET_PATH, 'utf8'));
  const cache = JSON.parse(await fs.readFile(PHRASE_CACHE_PATH, 'utf8'));
  const steps = [...new Set(exercises.flatMap((e) => e.instruction_steps?.en || []))];

  console.log('Pass 1: offline dictionary...');
  let offlineCount = 0;
  for (const step of steps) {
    if (cache.steps[step] && hasVietnamese(cache.steps[step])) continue;
    const vi = translateOffline(step);
    if (hasVietnamese(vi) && vi.trim() !== step.trim()) {
      cache.steps[step] = vi;
      offlineCount += 1;
    }
  }
  console.log(`Offline translated: ${offlineCount}`);
  await fs.writeFile(PHRASE_CACHE_PATH, JSON.stringify(cache, null, 2));
  await fs.writeFile(OUTPUT_PATH, JSON.stringify(buildOverlay(exercises, cache), null, 2));

  const pending = steps.filter((s) => !cache.steps[s] || !hasVietnamese(cache.steps[s]));
  console.log(`Pass 2: API for ${pending.length} remaining steps...`);

  let done = 0;
  for (const step of pending) {
    let vi = '';
    try {
      vi = await translateGoogle(step);
      await sleep(DELAY_MS);
    } catch {
      try {
        vi = await translateMyMemory(step);
        await sleep(DELAY_MS);
      } catch (error) {
        console.warn(`API skip: ${step.slice(0, 50)}...`);
      }
    }
    if (hasVietnamese(vi) && vi.trim() !== step.trim()) {
      cache.steps[step] = vi;
    }
    done += 1;
    if (done % 25 === 0) {
      console.log(`API ${done}/${pending.length} (total cached: ${Object.keys(cache.steps).length})`);
      await fs.writeFile(PHRASE_CACHE_PATH, JSON.stringify(cache, null, 2));
      await fs.writeFile(OUTPUT_PATH, JSON.stringify(buildOverlay(exercises, cache), null, 2));
    }
    await sleep(DELAY_MS);
  }

  await fs.writeFile(PHRASE_CACHE_PATH, JSON.stringify(cache, null, 2));
  await fs.writeFile(OUTPUT_PATH, JSON.stringify(buildOverlay(exercises, cache), null, 2));
  console.log(`Done. Steps cached: ${Object.keys(cache.steps).length}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
