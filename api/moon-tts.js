// Vercel Serverless Function: /api/moon-tts
// Keeps ELEVENLABS_API_KEY strictly on the server (set in Vercel Project Environment Variables).
// Primary voice: qWWAqFomnJ99VwQLREfT (Kate — Bright, Friendly & Positive)
// Automatic fallback on ElevenLabs Free Tier (HTTP 402): hpp4J3VqNfWAUOO0d1Us (Bella — Professional, Bright, Warm)

const PRIMARY_VOICE_ID = "qWWAqFomnJ99VwQLREfT";
const FALLBACK_VOICE_ID = "hpp4J3VqNfWAUOO0d1Us";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const apiKey = (process.env.ELEVENLABS_API_KEY || "").trim();
  if (!apiKey) {
    return res.status(503).json({
      error: "ELEVENLABS_API_KEY is not configured in server environment variables.",
    });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
    const text = String(body.text || "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 900);

    if (!text) {
      return res.status(400).json({ error: "Missing text payload" });
    }

    const voices = Array.from(
      new Set([
        (body.elevenLabsVoiceId || process.env.ELEVENLABS_VOICE_ID || PRIMARY_VOICE_ID).trim(),
        (process.env.ELEVENLABS_FALLBACK_VOICE_ID || FALLBACK_VOICE_ID).trim(),
      ])
    ).filter(Boolean);

    const models = ["eleven_multilingual_v2", "eleven_flash_v2_5"];
    let lastStatus = 500;

    for (const voiceId of voices) {
      for (const modelId of models) {
        const upstream = await fetch(
          `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`,
          {
            method: "POST",
            headers: {
              "xi-api-key": apiKey,
              "Content-Type": "application/json",
              Accept: "audio/mpeg",
            },
            body: JSON.stringify({
              text,
              model_id: modelId,
              voice_settings: {
                stability: 0.48,
                similarity_boost: 0.82,
                style: 0.30,
                use_speaker_boost: true,
              },
            }),
          }
        );

        if (upstream.ok) {
          const buf = Buffer.from(await upstream.arrayBuffer());
          res.setHeader("Content-Type", "audio/mpeg");
          res.setHeader("Cache-Control", "public, max-age=86400");
          res.setHeader("X-Moon-Voice-Provider", `elevenlabs:${voiceId}:${modelId}`);
          return res.status(200).send(buf);
        }

        lastStatus = upstream.status;
        if (upstream.status === 402) {
          // Paid-plan library voice restriction -> fall back immediately to premade voice
          break;
        }
      }
    }

    return res.status(lastStatus).json({ error: "ElevenLabs synthesis failed" });
  } catch (err) {
    return res.status(500).json({ error: err?.message || "Internal TTS proxy error" });
  }
}
