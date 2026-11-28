import { defineConfig, loadEnv } from "vite";
import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const PYTHON_BIN =
  "C:\\Users\\camil\\AppData\\Local\\Python\\pythoncore-3.14-64\\python.exe";
const CACHE_DIR = path.resolve(
  process.cwd(),
  "public",
  "assets",
  "moon-voice",
  "cache"
);

// Voz principal solicitada en ElevenLabs: Kate (qWWAqFomnJ99VwQLREfT)
// Si el plan gratuito de ElevenLabs bloquea voces de librería con HTTP 402,
// se usa automáticamente Bella (premade: Professional, Bright, Warm) sobre eleven_multilingual_v2.
const PRIMARY_ELEVENLABS_VOICE_ID = "qWWAqFomnJ99VwQLREfT";
const FALLBACK_ELEVENLABS_VOICE_ID = "hpp4J3VqNfWAUOO0d1Us"; // Bella - Professional, Bright, Warm
const DEFAULT_ELEVENLABS_MODEL_ID = "eleven_multilingual_v2";
const DEFAULT_COLOMBIAN_NEURAL_VOICE = "es-CO-SalomeNeural";

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
      if (body.length > 50_000) {
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

async function synthesizeWithElevenLabs({
  text,
  apiKey,
  voiceId,
  fallbackVoiceId,
  modelId,
}) {
  const candidateVoices = Array.from(
    new Set([
      (voiceId || PRIMARY_ELEVENLABS_VOICE_ID).trim(),
      (fallbackVoiceId || FALLBACK_ELEVENLABS_VOICE_ID).trim(),
    ])
  ).filter(Boolean);

  const preferredModels = Array.from(
    new Set([
      modelId || DEFAULT_ELEVENLABS_MODEL_ID,
      "eleven_multilingual_v2",
      "eleven_flash_v2_5",
      "eleven_turbo_v2_5",
    ])
  );

  let lastError = null;
  for (const currentVoice of candidateVoices) {
    let hitPaidVoiceRestriction = false;
    for (const currentModel of preferredModels) {
      try {
        const response = await fetch(
          `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(
            currentVoice
          )}?output_format=mp3_44100_128`,
          {
            method: "POST",
            headers: {
              "xi-api-key": apiKey.trim(),
              "Content-Type": "application/json",
              Accept: "audio/mpeg",
            },
            body: JSON.stringify({
              text,
              model_id: currentModel,
              voice_settings: {
                stability: 0.48,
                similarity_boost: 0.82,
                style: 0.30,
                use_speaker_boost: true,
              },
            }),
          }
        );

        if (response.ok) {
          const arrayBuf = await response.arrayBuffer();
          return {
            buffer: Buffer.from(arrayBuf),
            provider: `elevenlabs:${currentVoice}:${currentModel}`,
          };
        }

        if (response.status === 402) {
          // Library voice requires a paid ElevenLabs tier -> jump directly to fallback premade voice
          hitPaidVoiceRestriction = true;
          lastError = new Error(
            `ElevenLabs HTTP 402 paid_plan_required (${currentVoice})`
          );
          break;
        }
        lastError = new Error(
          `ElevenLabs HTTP ${response.status} (${currentVoice}/${currentModel})`
        );
      } catch (err) {
        lastError = err;
      }
    }
    if (!hitPaidVoiceRestriction && candidateVoices.length === 1) break;
  }
  throw lastError || new Error("No se pudo sintetizar con ElevenLabs");
}

function synthesizeWithColombianNeural(text, outFilePath) {
  return new Promise((resolve, reject) => {
    fs.mkdirSync(path.dirname(outFilePath), { recursive: true });
    const args = [
      "-m",
      "edge_tts",
      "--voice",
      DEFAULT_COLOMBIAN_NEURAL_VOICE,
      "--rate=+4%",
      "--pitch=+2Hz",
      "--text",
      text,
      "--write-media",
      outFilePath,
    ];

    const proc = spawn(PYTHON_BIN, args, { windowsHide: true });
    let stderr = "";
    proc.stderr.on("data", (d) => {
      stderr += d.toString();
    });
    proc.on("close", (code) => {
      if (code === 0 && fs.existsSync(outFilePath)) {
        resolve(fs.readFileSync(outFilePath));
      } else {
        reject(new Error(stderr || `edge_tts exited with code ${code}`));
      }
    });
    proc.on("error", reject);
  });
}

function moonVoiceMiddlewarePlugin(serverEnv) {
  return {
    name: "moon-elevenlabs-server-proxy",
    configureServer(server) {
      server.middlewares.use("/api/moon-tts", async (req, res) => {
        if (req.method !== "POST") {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: "Method Not Allowed" }));
          return;
        }

        try {
          const raw = await readRequestBody(req);
          const payload = JSON.parse(raw || "{}");
          const cleanText = String(payload.text || "")
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 900);

          if (!cleanText) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: "Missing text" }));
            return;
          }

          // Credencial leída exclusivamente en servidor desde .env.local (nunca expuesta al navegador)
          const apiKey = (
            serverEnv.ELEVENLABS_API_KEY ||
            process.env.ELEVENLABS_API_KEY ||
            ""
          ).trim();
          const voiceId = (
            payload.elevenLabsVoiceId ||
            serverEnv.ELEVENLABS_VOICE_ID ||
            process.env.ELEVENLABS_VOICE_ID ||
            PRIMARY_ELEVENLABS_VOICE_ID
          ).trim();
          const fallbackVoiceId = (
            serverEnv.ELEVENLABS_FALLBACK_VOICE_ID ||
            FALLBACK_ELEVENLABS_VOICE_ID
          ).trim();
          const modelId = (
            payload.elevenLabsModelId ||
            serverEnv.ELEVENLABS_MODEL_ID ||
            DEFAULT_ELEVENLABS_MODEL_ID
          ).trim();

          const hashKey = crypto
            .createHash("sha1")
            .update(
              `${apiKey ? "el:" + voiceId + ":" + modelId : "co-salome"}:${cleanText}`
            )
            .digest("hex")
            .slice(0, 16);

          fs.mkdirSync(CACHE_DIR, { recursive: true });
          const cachedFile = path.join(CACHE_DIR, `tts_${hashKey}.mp3`);

          if (fs.existsSync(cachedFile)) {
            const buf = fs.readFileSync(cachedFile);
            res.setHeader("Content-Type", "audio/mpeg");
            res.setHeader(
              "X-Moon-Voice-Provider",
              apiKey ? "elevenlabs-cache" : "es-CO-SalomeNeural-cache"
            );
            res.end(buf);
            return;
          }

          if (apiKey) {
            try {
              const { buffer, provider } = await synthesizeWithElevenLabs({
                text: cleanText,
                apiKey,
                voiceId,
                fallbackVoiceId,
                modelId,
              });
              fs.writeFileSync(cachedFile, buffer);
              res.setHeader("Content-Type", "audio/mpeg");
              res.setHeader("X-Moon-Voice-Provider", provider);
              res.end(buffer);
              return;
            } catch (elevenErr) {
              console.warn(
                "[MOON TTS] ElevenLabs falló, usando voz neuronal local es-CO-SalomeNeural:",
                elevenErr.message
              );
            }
          }

          const buffer = await synthesizeWithColombianNeural(
            cleanText,
            cachedFile
          );
          res.setHeader("Content-Type", "audio/mpeg");
          res.setHeader("X-Moon-Voice-Provider", "es-CO-SalomeNeural");
          res.end(buffer);
        } catch (err) {
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: err.message }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const serverEnv = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [moonVoiceMiddlewarePlugin(serverEnv)],
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            three: ["three"],
            gsap: ["gsap"],
          },
        },
      },
    },
    server: {
      host: "127.0.0.1",
      port: 5174,
    },
  };
});
