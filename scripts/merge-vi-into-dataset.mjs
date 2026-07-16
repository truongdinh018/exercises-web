#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SOURCE_PATH = path.resolve(ROOT, 'public/dataset/data/exercises.json');
const OVERLAY_PATH = path.resolve(ROOT, 'generated/exercises.vi-overlay.json');
const OUTPUT_PATH = path.resolve(ROOT, 'generated/exercises.merged.json');
const SCHEMA_PATH = path.resolve(ROOT, 'public/dataset/data/exercises.schema.json');

async function loadJson(filePath, fallback = null) {
  try {
    return JSON.parse(await fs.readFile(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

function mergeExercise(exercise, overlayEntry) {
  const stepsVi = overlayEntry?.steps_vi || exercise.instruction_steps?.en || [];
  const instructionsVi =
    overlayEntry?.instructions_vi || stepsVi.join(' ') || exercise.instructions?.en || '';

  return {
    ...exercise,
    name_vi: overlayEntry?.name_vi || exercise.name,
    instructions: {
      ...exercise.instructions,
      vi: instructionsVi,
    },
    instruction_steps: {
      ...exercise.instruction_steps,
      vi: stepsVi,
    },
  };
}

function slimExercise(exercise) {
  return {
    id: exercise.id,
    name: exercise.name,
    name_vi: exercise.name_vi,
    category: exercise.category,
    body_part: exercise.body_part,
    equipment: exercise.equipment,
    muscle_group: exercise.muscle_group,
    secondary_muscles: exercise.secondary_muscles,
    target: exercise.target,
    image: exercise.image,
    gif_url: exercise.gif_url,
    attribution: exercise.attribution,
    instructions: { vi: exercise.instructions?.vi || '' },
    instruction_steps: { vi: exercise.instruction_steps?.vi || [] },
  };
}

async function updateSchema(schema) {
  if (!schema) return;

  const addVi = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    if (obj.enum && Array.isArray(obj.enum) && obj.enum.includes('en') && !obj.enum.includes('vi')) {
      obj.enum.push('vi');
    }
    for (const value of Object.values(obj)) {
      if (typeof value === 'object') addVi(value);
    }
  };

  addVi(schema);
  if (schema.properties && !schema.properties.name_vi) {
    schema.properties.name_vi = { type: 'string', description: 'Vietnamese exercise name' };
  }
}

function buildOverlayFromCache(exercises, phraseCache) {
  const overlay = {};
  for (const exercise of exercises) {
    const stepsEn = exercise.instruction_steps?.en || [];
    const steps_vi = stepsEn.map((step) => {
      const translated = phraseCache.steps?.[step];
      return translated && translated !== step ? translated : step;
    });
    const nameVi = phraseCache.names?.[exercise.name];
    overlay[exercise.id] = {
      name_vi: nameVi && nameVi !== exercise.name ? nameVi : exercise.name,
      steps_vi,
      instructions_vi: steps_vi.join(' '),
    };
  }
  return overlay;
}

async function main() {
  const exercises = JSON.parse(await fs.readFile(SOURCE_PATH, 'utf8'));
  const phraseCache = await loadJson(path.resolve(ROOT, 'generated/phrase-cache.json'), null);
  const overlayFile = await loadJson(OVERLAY_PATH, {});
  const overlay = phraseCache ? buildOverlayFromCache(exercises, phraseCache) : overlayFile;

  const merged = exercises.map((exercise) => mergeExercise(exercise, overlay[exercise.id]));
  const slim = merged.map(slimExercise);

  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await fs.writeFile(OUTPUT_PATH, JSON.stringify(merged, null, 2), 'utf8');

  const slimOutput = path.resolve(ROOT, 'generated/exercises.slim.json');
  await fs.writeFile(slimOutput, JSON.stringify(slim), 'utf8');

  const publicOutput = path.resolve(ROOT, 'public/generated/exercises.merged.json');
  const publicSlim = path.resolve(ROOT, 'public/generated/exercises.slim.json');
  await fs.mkdir(path.dirname(publicOutput), { recursive: true });
  await fs.writeFile(publicOutput, JSON.stringify(merged, null, 2), 'utf8');
  await fs.writeFile(publicSlim, JSON.stringify(slim), 'utf8');

  const schema = await loadJson(SCHEMA_PATH);
  await updateSchema(schema);
  if (schema) {
    const schemaOut = path.resolve(ROOT, 'generated/exercises.schema.json');
    await fs.writeFile(schemaOut, JSON.stringify(schema, null, 2), 'utf8');
  }

  const withVi = merged.filter((ex) => ex.instruction_steps?.vi?.length).length;
  console.log(`Merged ${merged.length} exercises (${withVi} with Vietnamese steps) -> ${OUTPUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
