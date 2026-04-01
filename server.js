import 'dotenv/config';
import express from 'express';
import OpenAI from 'openai';

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));

const client = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, openaiConfigured: Boolean(client) });
});

app.post('/api/naming-review', async (req, res) => {
  try {
    const { orgStandard, candidateNames, context } = req.body ?? {};

    if (!orgStandard || !Array.isArray(candidateNames) || candidateNames.length === 0) {
      return res.status(400).json({
        error: 'Please provide orgStandard and a non-empty candidateNames array.'
      });
    }

    if (!client) {
      return res.status(500).json({
        error: 'OPENAI_API_KEY is missing. Configure it in your environment before using the assistant.'
      });
    }

    const prompt = `You are a strict naming standards reviewer and naming suggestion assistant.

Org naming standard:
${orgStandard}

Context from user:
${context || 'No additional context'}

Candidate names to review:
${candidateNames.map((n, i) => `${i + 1}. ${n}`).join('\n')}

Return only valid JSON with this schema:
{
  "summary": "short explanation",
  "results": [
    {
      "name": "candidate",
      "isCompliant": true,
      "reasons": ["..."],
      "suggestions": ["...up to 3 better alternatives..."]
    }
  ],
  "newSuggestions": ["...5 fresh names aligned to standard..."]
}

Rules:
- Be strict and deterministic.
- If a candidate violates standard, isCompliant must be false.
- suggestions should be actionable and concise.
- newSuggestions must be unique and reflect context.`;

    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
      temperature: 0.2,
      messages: [
        { role: 'system', content: 'You are an expert software naming convention checker.' },
        { role: 'user', content: prompt }
      ],
      response_format: { type: 'json_object' }
    });

    const content = completion.choices?.[0]?.message?.content;

    if (!content) {
      return res.status(502).json({ error: 'Empty response from OpenAI.' });
    }

    return res.json(JSON.parse(content));
  } catch (error) {
    return res.status(500).json({
      error: 'Failed to process naming review.',
      detail: error?.message || String(error)
    });
  }
});

app.listen(port, () => {
  console.log(`Naming assistant running on http://localhost:${port}`);
});
