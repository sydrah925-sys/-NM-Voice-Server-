import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";

const app = express();
app.disable("x-powered-by");

const PORT = Number(process.env.PORT || 3000);
const API_KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.OPENAI_TTS_MODEL || "gpt-4o-mini-tts";
const allowedVoices = new Set([
  "alloy", "ash", "ballad", "coral", "echo", "fable",
  "onyx", "nova", "sage", "shimmer", "verse", "marin", "cedar"
]);

const allowedOrigins = (process.env.ALLOWED_ORIGINS || "")
  .split(",").map(x => x.trim()).filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    // Native Android WebView may not send an Origin header.
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Origin not allowed"));
  },
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type"]
}));
app.use(express.json({ limit: "16kb" }));

const ttsLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false
});

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    configured: Boolean(API_KEY),
    voices: [...allowedVoices]
  });
});

app.post("/api/tts", ttsLimiter, async (req, res) => {
  try {
    if (!API_KEY) return res.status(503).json({ error: "OPENAI_API_KEY is not configured on the server." });

    const number = req.body?.number;
    const voice = String(req.body?.voice || "marin").toLowerCase();
    const rate = Number(req.body?.rate ?? 1);

    if (number === undefined || number === null || !/^\d{1,8}$/.test(String(number))) {
      return res.status(400).json({ error: "number must contain 1 to 8 digits." });
    }
    if (!allowedVoices.has(voice)) {
      return res.status(400).json({ error: "Unsupported voice." });
    }
    if (!Number.isFinite(rate)) {
      return res.status(400).json({ error: "rate must be a number." });
    }

    const speed = Math.min(4, Math.max(0.25, rate));
    const upstream = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: MODEL,
        input: String(number),
        voice,
        speed,
        response_format: "mp3",
        instructions: "Speak the number clearly and naturally. Do not add any other words."
      }),
      signal: AbortSignal.timeout(30000)
    });

    if (!upstream.ok) {
      const detail = await upstream.text();
      console.error("OpenAI TTS error:", upstream.status, detail.slice(0, 1000));
      return res.status(502).json({ error: "OpenAI could not generate the audio. Check API billing, model access, and server logs." });
    }

    const audio = Buffer.from(await upstream.arrayBuffer());
    if (!audio.length) return res.status(502).json({ error: "OpenAI returned empty audio." });

    res.set({
      "Content-Type": "audio/mpeg",
      "Content-Length": String(audio.length),
      "Cache-Control": "no-store"
    });
    return res.status(200).send(audio);
  } catch (error) {
    console.error("TTS route error:", error);
    return res.status(500).json({ error: "Voice server error. Check server logs." });
  }
});

app.get("/", (_req, res) => res.type("text").send("NM Voice Server is running."));
app.listen(PORT, "0.0.0.0", () => console.log(`NM Voice Server listening on ${PORT}`));
