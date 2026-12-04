import { Router } from 'express';
import { parseLawyer } from '../validate.js';
import { toGeminiContents } from '../conversation.js';
import { callGemini } from '../../../shared/gemini.js';
import { mockResponse } from '../mock.js';
import { LAWYER_SYSTEM, LAWYER_SCHEMA } from '../prompts/lawyer.js';

export const lawyerRouter = Router();

lawyerRouter.post('/lawyer', async (req, res) => {
  const { history } = parseLawyer(req.body);
  // Rôles inversés : le modèle joue le suspect, l'inspecteur devient 'user'.
  const contents = toGeminiContents(history, { selfRole: 'suspect' });
  const out = await callGemini({
    system: LAWYER_SYSTEM,
    contents,
    schema: LAWYER_SCHEMA,
    temperature: 1.0,
    mock: () => mockResponse('lawyer'),
  });
  res.json({
    reply: typeof out.reply === 'string' && out.reply.trim() ? out.reply.trim() : 'Euh… je… respire. Beaucoup. Comme un humain.',
    whisper: typeof out.whisper === 'string' ? out.whisper.trim() : '',
  });
});
