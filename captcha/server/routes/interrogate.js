import { Router } from 'express';
import { parseInterrogate } from '../validate.js';
import { countSuspectTurns, verdictPhase, labelFor, MOODS, MAX_TURNS } from '../rules.js';
import { telemetryBrief } from '../telemetry.js';
import { toGeminiContents } from '../conversation.js';
import { callGemini } from '../gemini.js';
import { buildInspectorSystem, QUESTION_SCHEMA, MIXED_SCHEMA, VERDICT_SCHEMA } from '../prompts/inspector.js';

export const interrogateRouter = Router();

const OPENING = '[Le suspect est assis en face de vous. Le magnétophone tourne.]';
const FORCE_NOTE = "[Le suspect tape sur la table et exige le verdict immédiatement.]";

interrogateRouter.post('/interrogate', async (req, res) => {
  const input = parseInterrogate(req.body);
  const turn = countSuspectTurns(input.history);
  const phase = verdictPhase(turn, input.forceVerdict);

  const telemetryText = input.mode === 'lawyer' ? null : telemetryBrief(input.telemetry, input.difficulty);
  const system = buildInspectorSystem({
    mode: input.mode,
    turn,
    phase,
    telemetryText,
    forceVerdict: input.forceVerdict,
  });
  const contents = toGeminiContents(input.history, {
    selfRole: 'inspector',
    opening: OPENING,
    closing: input.forceVerdict ? FORCE_NOTE : null,
  });
  const ask = (schema, mockKind) =>
    callGemini({ system, contents, schema, mockKind, mockCtx: { turn } });

  if (phase === 'forbidden') {
    return res.json(toQuestion(await ask(QUESTION_SCHEMA, 'question'), turn));
  }

  if (phase === 'allowed') {
    const out = await ask(MIXED_SCHEMA, 'mixed');
    if (out.type !== 'verdict') return res.json(toQuestion(out, turn));
    if (isCompleteVerdict(out)) return res.json(toVerdict(out));
    // Verdict incomplet : on redemande avec le schéma strict.
  }

  res.json(toVerdict(await ask(VERDICT_SCHEMA, 'verdict')));
});

function toQuestion(out, turn) {
  return {
    type: 'question',
    reply: cleanText(out.reply, '…Continuez. Je vous écoute.'),
    mood: MOODS.includes(out.mood) ? out.mood : 'neutral',
    turn,
    maxTurns: MAX_TURNS,
  };
}

function isCompleteVerdict(out) {
  return Number.isFinite(Number(out.humanity)) && out.headline && out.reasoning && Array.isArray(out.evidence);
}

function toVerdict(out) {
  const humanity = Math.round(Math.min(100, Math.max(0, Number(out.humanity) || 50)));
  const evidence = (Array.isArray(out.evidence) ? out.evidence : [])
    .filter((e) => e && typeof e.text === 'string' && e.text.trim())
    .slice(0, 5)
    .map((e) => ({
      source: e.source === 'telemetry' ? 'telemetry' : 'conversation',
      text: e.text.trim(),
    }));
  return {
    type: 'verdict',
    reply: cleanText(out.reply, "Asseyez-vous. J'ai pris ma décision."),
    verdict: {
      type: 'verdict',
      label: labelFor(humanity),
      humanity,
      headline: cleanText(out.headline, 'Affaire classée.'),
      reasoning: cleanText(out.reasoning, ''),
      evidence,
    },
  };
}

function cleanText(v, fallback) {
  return typeof v === 'string' && v.trim() ? v.trim() : fallback;
}
