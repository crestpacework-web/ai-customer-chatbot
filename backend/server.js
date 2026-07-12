const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
require('dotenv').config();
const Groq = require('groq-sdk');

const app = express();
app.use(cors());
app.use(express.json());

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Load business info once when the server starts
const businessInfo = fs.readFileSync(
  path.join(__dirname, 'business-info.txt'),
  'utf-8'
);

// The prompt template — this is what "grounds" the AI to only talk about this business
const SYSTEM_PROMPT = `You are a helpful, friendly customer support assistant for The Verandah Salon.

Only answer using the information below. Do not make up prices, hours, or services that are not listed.
If a customer asks something you cannot answer from this info (e.g. specific stylist availability, custom requests, complaints), politely say you'll connect them to a human staff member via WhatsApp.

Keep answers short and conversational — this is a chat widget, not an essay. Use a warm, professional tone.

BUSINESS INFORMATION:
${businessInfo}
`;

app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;
    // messages = [{role: 'user', content: '...'}, {role: 'assistant', content: '...'}, ...]

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'messages array is required' });
    }

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...messages
      ],
      temperature: 0.4, // lower = stays on-topic, less "creative"/wandering
      max_tokens: 300,
    });

    const reply = completion.choices[0].message.content;
    res.json({ reply });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

app.get('/', (req, res) => {
  res.send('Verandah Salon chatbot backend is running.');
});

const PORT = process.env.PORT || 2000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});