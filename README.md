# Verandah Salon — AI Chat Widget

An embeddable AI customer-support chat widget for a fictional salon brand
("The Verandah Salon"), powered by an LLM (via the Groq API) that answers
customer questions strictly from a business-info knowledge file — no
hallucinated prices, hours, or services.

This is built as a portfolio demo of a pattern many small businesses want:
a chatbot on their website that can answer "what are your hours," "how much
is a haircut," "where are you located," etc., 24/7, without a human on the
other end — and hands off to WhatsApp for anything it can't answer.

## What this demonstrates

- **Retrieval-grounded chatbot**: the AI is instructed to only answer from
  a plain-text business info file (`business-info.txt`) — hours, pricing,
  policies, contact info — rather than inventing answers
- **Drop-in embeddable widget**: `widget.js` + `widget.css` inject a chat
  bubble and window into any webpage with a single `<script>` tag — no
  framework required on the client side
- **Lightweight Node/Express backend** that proxies chat requests to the
  Groq API (running Llama 3.3 70B), keeping the API key server-side and
  out of the browser
- Typing indicator, conversation memory within a session, and a graceful
  fallback message if the backend is unreachable

## Tech stack

- **Backend:** Node.js, Express, [Groq SDK](https://www.npmjs.com/package/groq-sdk)
  (Llama 3.3 70B via Groq's inference API), `dotenv`, `cors`
- **Widget:** Vanilla JavaScript + CSS, no framework, no build step
- **Demo page:** static `demo.html` showing the widget embedded on a
  sample salon page

## Project structure

```
proj_5_ai_chatbot/
├── backend/
│   ├── server.js           <- Express server, /api/chat endpoint
│   ├── business-info.txt    <- knowledge source the AI is grounded on
│   ├── package.json
│   └── .gitignore           <- excludes node_modules/ and .env
├── widget/
│   ├── widget.js             <- embeddable chat widget logic
│   └── widget.css
├── demo.html                  <- sample page with the widget embedded
└── LICENSE
```

## Running it locally

**1. Install backend dependencies**
```bash
cd backend
npm install
```

**2. Create a `.env` file inside `backend/`** (not included in this repo)
with your own Groq API key:
```
GROQ_API_KEY=your_groq_api_key_here
PORT=2000
```
Get a free key at [console.groq.com](https://console.groq.com/keys).

**3. Start the backend**
```bash
node server.js
```
The server runs at `http://localhost:2000`.

**4. Open the demo**

Open `demo.html` in a browser (or serve it with `npx serve .`). The chat
bubble in the corner is powered by the running backend.

## How the "grounding" works

The backend loads `business-info.txt` once at startup and injects it into
the system prompt sent to the model on every request, along with an
instruction to only answer from that information and to hand off to a
human via WhatsApp for anything else. This keeps the assistant from
inventing prices or hours it wasn't given — a common failure mode with
raw LLM chatbots.

## Customizing for a real client

1. Replace the contents of `business-info.txt` with the real business's
   hours, services, pricing, and policies.
2. Update the system prompt in `server.js` with the real business name.
3. Update `BACKEND_URL` in `widget.js` from `localhost` to the deployed
   backend's URL once hosted (e.g. Render, Railway, Fly.io).
4. Style `widget.css` to match the client's brand colors.
5. Set up the client's own Groq (or other LLM provider) API key — never
   reuse a key across clients/projects.

## Notes on this demo

- All business details (name, address, pricing, contact info) are
  fictional, created for demonstration purposes.
- `node_modules/` and `.env` are intentionally excluded — see
  `backend/.gitignore`. Run `npm install` to regenerate dependencies.

## License

See [LICENSE](LICENSE) — this code is shared for portfolio/demonstration
purposes only; reuse requires permission.