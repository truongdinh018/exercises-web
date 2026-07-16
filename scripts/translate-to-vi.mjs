#!/usr/bin/env node
/**
 * Translate exercises to Vietnamese using unique phrase caching.
 * Providers (priority): OpenAI > Google Translate > MyMemory
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { translate as googleTranslate } from '@vitalets/google-translate-api';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATASET_PATH = path.resolve(ROOT, 'public/dataset/data/exercises.json');
const PHRASE_CACHE_PATH = path.resolve(ROOT, 'generated/phrase-cache.json');
const OUTPUT_PATH = path.resolve(ROOT, 'generated/exercises.vi-overlay.json');

const BATCH_SIZE = Number(process.env.TRANSLATE_BATCH_SIZE || 40);
const CONCURRENCY = Number(process.env.TRANSLATE_CONCURRENCY || 6);
const DELAY_MS = Number(process.env.TRANSLATE_DELAY_MS || 120);
const LIMIT = process.env.TRANSLATE_LIMIT ? Number(process.env.TRANSLATE_LIMIT) : null;
const PROVIDER = process.env.TRANSLATE_PROVIDER || 'google';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function loadJson(filePath, fallback) {
  try {
    return JSON.parse(await fs.readFile(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

async function saveJson(filePath, data) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
}

async function translateWithGoogle(text, attempt = 0) {
  try {
    const result = await googleTranslate(text, { from: 'en', to: 'vi' });
    return result.text;
  } catch (error) {
    const message = String(error?.message || error);
    const isRateLimit = message.includes('Too Many Requests') || message.includes('429');
    if (attempt >= 8) throw error;
    const waitMs = isRateLimit ? 15000 * (attempt + 1) : 2000 * (attempt + 1);
    console.warn(`Google retry ${attempt + 1} in ${waitMs}ms: ${message.slice(0, 80)}`);
    await sleep(waitMs);
    return translateWithGoogle(text, attempt + 1);
  }
}

async function translateWithMyMemory(text, attempt = 0) {
  const url = new URL('https://api.mymemory.translated.net/get');
  url.searchParams.set('q', text.slice(0, 480));
  url.searchParams.set('langpair', 'en|vi');

  const response = await fetch(url);
  if (response.status === 429) {
    if (attempt >= 8) throw new Error('MyMemory rate limit exceeded after retries');
    await sleep(8000 * (attempt + 1));
    return translateWithMyMemory(text, attempt + 1);
  }
  if (!response.ok) throw new Error(`MyMemory HTTP ${response.status}`);
  const data = await response.json();
  if (data.responseStatus !== 200) {
    if (attempt < 5) {
      await sleep(4000 * (attempt + 1));
      return translateWithMyMemory(text, attempt + 1);
    }
    throw new Error(data.responseDetails || 'MyMemory translation failed');
  }
  return data.responseData.translatedText;
}

async function translateText(text) {
  if (PROVIDER === 'mymemory') return translateWithMyMemory(text);
  return translateWithGoogle(text);
}

function isValidTranslation(source, translated) {
  if (!translated || translated.trim() === source.trim()) return false;
  return /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i.test(translated);
}

async function translateWithOpenAI(items) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            'Bạn dịch nội dung bài tập gym từ tiếng Anh sang tiếng Việt tự nhiên, dễ hiểu khi tập. Trả JSON {"items":[{"en":"...","vi":"..."}]}.',
        },
        {
          role: 'user',
          content: JSON.stringify(items),
        },
      ],
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`OpenAI error ${response.status}: ${text}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  const parsed = JSON.parse(content);
  return parsed.items || [];
}

function collectPhrases(exercises) {
  const names = new Set();
  const steps = new Set();
  for (const exercise of exercises) {
    names.add(exercise.name);
    for (const step of exercise.instruction_steps?.en || []) {
      steps.add(step);
    }
  }
  return { names: [...names], steps: [...steps] };
}

function buildOverlay(exercises, phraseCache) {
  const overlay = {};
  for (const exercise of exercises) {
    const stepsEn = exercise.instruction_steps?.en || [];
    const steps_vi = stepsEn.map((step) => {
      const translated = phraseCache.steps[step];
      return translated && translated !== step ? translated : step;
    });
    const nameVi = phraseCache.names[exercise.name];
    overlay[exercise.id] = {
      name_vi: nameVi && nameVi !== exercise.name ? nameVi : exercise.name,
      steps_vi,
      instructions_vi: steps_vi.join(' '),
    };
  }
  return overlay;
}

async function translateBatchConcurrent(phrases, cacheBucket, label, phraseCache, exercises) {
  const pending = phrases.filter((phrase) => !isValidTranslation(phrase, cacheBucket[phrase] || ''));
  const limited = LIMIT ? pending.slice(0, LIMIT) : pending;
  console.log(`${label}: ${limited.length} pending / ${phrases.length} total`);

  if (process.env.OPENAI_API_KEY) {
    for (let i = 0; i < limited.length; i += BATCH_SIZE) {
      const batch = limited.slice(i, i + BATCH_SIZE).map((en) => ({ en }));
      console.log(`${label} OpenAI batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(limited.length / BATCH_SIZE)}`);
      const translated = await translateWithOpenAI(batch);
      if (!translated) break;
      for (const item of translated) {
        cacheBucket[item.en] = item.vi;
      }
      await saveJson(PHRASE_CACHE_PATH, phraseCache);
      await saveJson(OUTPUT_PATH, buildOverlay(exercises, phraseCache));
      await sleep(300);
    }
    return;
  }

  let done = 0;
  for (let i = 0; i < limited.length; i += CONCURRENCY) {
    const chunk = limited.slice(i, i + CONCURRENCY);
    const results = await Promise.all(
      chunk.map(async (phrase) => {
        try {
          const vi = await translateText(phrase);
          return { phrase, vi, ok: true };
        } catch (error) {
          console.warn(`Failed: ${phrase.slice(0, 60)}...`);
          return { phrase, vi: '', ok: false };
        }
      }),
    );

    for (const { phrase, vi, ok } of results) {
      if (ok && isValidTranslation(phrase, vi)) {
        cacheBucket[phrase] = vi;
      }
      done += 1;
    }

    if (done % 30 === 0 || i + CONCURRENCY >= limited.length) {
      console.log(`${label}: ${done}/${limited.length}`);
      await saveJson(PHRASE_CACHE_PATH, phraseCache);
      await saveJson(OUTPUT_PATH, buildOverlay(exercises, phraseCache));
    }

    await sleep(DELAY_MS);
  }
}

async function main() {
  const exercises = JSON.parse(await fs.readFile(DATASET_PATH, 'utf8'));
  const phraseCache = await loadJson(PHRASE_CACHE_PATH, { names: {}, steps: {} });
  const { names, steps } = collectPhrases(exercises);

  console.log(`Provider: ${process.env.OPENAI_API_KEY ? 'OpenAI' : PROVIDER}`);

  await translateBatchConcurrent(names, phraseCache.names, 'Names', phraseCache, exercises);
  await saveJson(PHRASE_CACHE_PATH, phraseCache);
  await translateBatchConcurrent(steps, phraseCache.steps, 'Steps', phraseCache, exercises);
  await saveJson(PHRASE_CACHE_PATH, phraseCache);

  const overlay = buildOverlay(exercises, phraseCache);
  await saveJson(OUTPUT_PATH, overlay);
  console.log(`Done. Overlay: ${Object.keys(overlay).length} exercises`);
  console.log(`Cache: ${Object.keys(phraseCache.names).length} names, ${Object.keys(phraseCache.steps).length} steps`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
