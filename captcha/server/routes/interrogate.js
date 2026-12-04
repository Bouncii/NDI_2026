import { Router } from 'express';
import { parseInterrogate } from '../validate.js';
import { countSuspectTurns, verdictPhase, labelFor, adjustHumanity, MOODS, MAX_TURNS } from '../rules.js';
import { telemetryBrief } from '../telemetry.js';
import { stylometryBrief } from '../stylometry.js';
import { toGeminiContents } from '../conversation.js';
import { callGemini } from '../../../shared/gemini.js';
import { mockResponse } from '../mock.js';
import { buildInspectorSystem, QUESTION_SCHEMA, MIXED_SCHEMA, VERDICT_SCHEMA } from '../prompts/inspector.js';

export const interrogateRouter = Router();

const OPENING = '[Le suspect est assis en face de vous. Le magnétophone tourne.]';
const FORCE_NOTE = "[Le suspect tape sur la table et exige le verdict immédiatement.]";

interrogateRouter.post('/interrogate', async (req, res) => {
  const input = parseInterrogate(req.body);
  const turn = countSuspectTurns(input.history);
  const phase = verdictPhase(turn, input.forceVerdict);

  const answers = input.history.filter((m) => m.role === 'suspect').map((m) => m.text);
  const telemetryText = input.mode === 'lawyer' ? null : telemetryBrief(input.telemetry, input.difficulty, answers);
  const system = buildInspectorSystem({
    mode: input.mode,
    turn,
    phase,
    telemetryText,
    styleText: stylometryBrief(input.history),
    previousReplies: input.history.filter((m) => m.role === 'inspector').map((m) => m.text),
    forceVerdict: input.forceVerdict,
  });
  const contents = toGeminiContents(input.history, {
    selfRole: 'inspector',
    opening: OPENING,
    closing: input.forceVerdict ? FORCE_NOTE : null,
  });
  const ask = (schema, mockKind, thinking = 'minimal') =>
    callGemini({ system, contents, schema, thinking, mock: () => mockResponse(mockKind, { turn }) });

  if (phase === 'forbidden') {
    return res.json(toQuestion(await ask(QUESTION_SCHEMA, 'question'), turn));
  }

  if (phase === 'allowed') {
    const out = await ask(MIXED_SCHEMA, 'mixed');
    if (out.type !== 'verdict') return res.json(toQuestion(out, turn));
    // L'inspecteur veut conclure : le verdict est rédigé par un appel dédié, plus réfléchi.
  }

  const out = await ask(VERDICT_SCHEMA, 'verdict', 'low');
  // Score hybride : le code corrige le score du LLM d'après la télémétrie, puis le label est recalculé.
  const llmScore = Number(out.humanity);
  const scored = adjustHumanity({
    humanity: Number.isFinite(llmScore) ? llmScore : 50,
    difficulty: input.difficulty,
    mode: input.mode,
    telemetry: input.telemetry,
    answers,
  });
  if (scored.adjustments.length) {
    const detail = scored.adjustments.map((a) => `${a.delta > 0 ? '+' : ''}${a.delta} (${a.rule})`).join(', ');
    console.log(`[verdict] ${input.difficulty} : LLM ${scored.base} → ${scored.humanity} : ${detail}`);
  }
  res.json(toVerdict({ ...out, humanity: scored.humanity }));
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

function toVerdict(out) {
  const raw = Number(out.humanity);
  // (Number.isFinite et non `|| 50` : un score de 0 est valide)
  const humanity = Math.round(Math.min(100, Math.max(0, Number.isFinite(raw) ? raw : 50)));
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
