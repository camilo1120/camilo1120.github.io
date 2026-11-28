import json
import os
import sys
import urllib.error
import urllib.request

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUTPUT_DIR = os.path.join(ROOT_DIR, "public", "assets", "moon-voice")
ENV_LOCAL_PATH = os.path.join(ROOT_DIR, ".env.local")


def load_env_file(env_path: str) -> dict:
    env = {}
    if not os.path.exists(env_path):
        return env
    with open(env_path, "r", encoding="utf-8") as fh:
        for raw_line in fh:
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, val = line.split("=", 1)
            env[key.strip()] = val.strip().strip('"').strip("'")
    return env


AUDIO_CLIPS = {
    "greeting_1": (
        "¡Hola! Qué gusto tenerte aquí. Soy MOON, la asistente de inteligencia artificial creada por Camilo Álvarez. "
        "¿Sabías que Camilo me diseñó desde cero? Mis ojos están hechos con caracteres ASCII vivos que siguen tu cursor. "
        "Pregúntame lo que quieras sobre sus proyectos, sus premios o cómo trabajar con él."
    ),
    "greeting_2": (
        "¿Sabías que con Camilo tienes estrategia de mercadeo, diseño en la Suite Adobe, modelado tres D y desarrollo web en una sola persona? "
        "Junto a su equipo Vibra Creativa ganó el Gran Prix Plata en los Premios Élite dos mil veinticuatro y Mención Especial Mundial B T L en dos mil veinticinco."
    ),
    "greeting_3": (
        "Mueve el puntero por la pantalla y verás cómo mis pupilas te siguen en tiempo real. "
        "Además, aquí abajo te esperan la grabadora pixel art y nuestro cuarto retro con Noir, Kirby y Camilo pixel. "
        "¡Escríbeme cualquier pregunta en el chat!"
    ),
    "moon_info": (
        "¡Sí, Camilo me creó desde cero! En su computador funciono como una aplicación en Electron conectada a sus notas en Obsidian. "
        "Para este portafolio web, diseñó mi motor conversacional ultraligero y mis ojos en arte ASCII para que puedas hablar conmigo al instante sin descargar gigas de datos."
    ),
    "identidad": (
        "Camilo Andrés Álvarez Morera es cristiano, estudiante de Mercadeo y Publicidad en la Universidad de Santander, UDES, y desarrollador creativo. "
        "Ganó el Gran Prix Plata en los Premios Élite dos mil veinticuatro y Mención Especial Mundial B T L en dos mil veinticinco, además de contar con certificación oficial de Google en Inteligencia Artificial."
    ),
    "programas": (
        "Camilo domina doce herramientas profesionales: tiene al cien por ciento Illustrator, Photoshop, After Effects, Premiere Pro, InDesign, Lightroom, Audition, CapCut, D cinco Render, Google Antigravity, Hermes y ChatGPT. "
        "Además, maneja Blender tres D en un noventa y cinco por ciento y DaVinci Resolve en un ochenta y cinco por ciento."
    ),
    "codigo_ia": (
        "En desarrollo web y Vibe Coding, Camilo crea páginas web inmersivas, catálogos digitales interactivos, menús Q R para restaurantes, experiencias de realidad aumentada y asistentes como yo, integrando buenas prácticas de ciberseguridad."
    ),
    "pagina_mercadeo": (
        "En mercadeo y publicidad, Camilo combina estrategia comercial, investigación de mercados, psicología del consumidor y planeación de medios con ejecución real de campañas tres sesenta, activaciones B T L, dirección de Reels y branding."
    ),
    "diseno_3d": (
        "Camilo modela en Blender tres D al noventa y cinco por ciento y renderiza en D cinco Render al cien por ciento. "
        "Crea desde empaques troquelados interactivos como Cereal Toon Galaxy y latas tres D, hasta visualización arquitectónica y vehículos como el Porsche novecientos once."
    ),
    "video_adobe": (
        "En producción audiovisual, Camilo dirige y edita comerciales, reels virales y videoclips como Entre Mitos. "
        "Usa Premiere Pro, After Effects y CapCut al cien por ciento, junto con corrección de color profesional en DaVinci Resolve al ochenta y cinco por ciento."
    ),
    "seguridad": (
        "Camilo aplica ciberseguridad práctica en cada proyecto web: protección OWASP, sanitización de formularios, manejo seguro de credenciales, privacidad de datos y lo aprendido en su certificación profesional de Google."
    ),
    "fe_exodo": (
        "El fundamento de la vida y del trabajo de Camilo es su fe cristiana, inspirada en Éxodo treinta y uno, del tres al cinco: "
        "entender la sabiduría, la inteligencia, la ciencia y el arte como dones dados por Dios para crear cada obra con excelencia e integridad."
    ),
    "proyectos": (
        "Entre los proyectos destacados de Camilo están la joyería IKAR en tres D, el empaque interactivo Cereal Toon Galaxy, el videoclip Entre Mitos, "
        "Rosa Origen P W A, Flor Export Challenge, Lechonas Chevo, el render de la Iglesia Pentecostal y yo, su asistente MOON."
    ),
    "petdex": (
        "En el Stage diez entrarás al Cuarto Pixel Art interactivo de Camilo, con físicas dos punto cinco D donde Noir Webling, Kirby y el propio Camilo en pixel art caminan, saltan, interactúan entre ellos y con el cuarto."
    ),
    "contacto": (
        "¡Trabajar con Camilo es muy fácil! Está disponible para agencias, empresas y proyectos freelance de mercadeo, diseño, tres D o desarrollo web. "
        "En el Stage trece al final encontrarás sus pegatinas holográficas directas de WhatsApp, LinkedIn, GitHub e Instagram."
    ),
    "saludo_chat": (
        "¡Hola! Qué alegría saludarte. Estoy súper bien y lista para contarte todo sobre Camilo Álvarez. ¿Qué te gustaría saber primero: sus proyectos, sus premios, los programas que domina o cómo contactarlo?"
    ),
    "contratar": (
        "Contratar a Camilo es sumar cuatro perfiles en uno: estratega de mercadeo y publicidad, diseñador de la Suite Adobe, artista tres D en Blender y desarrollador web con inteligencia artificial. "
        "Eso significa que lleva una idea desde el brief comercial hasta el producto digital terminado."
    ),
}


def synthesize_elevenlabs(
    text: str,
    api_key: str,
    voice_ids: list[str],
    models: list[str],
) -> tuple[bytes, str, str]:
    last_err = None
    for voice_id in voice_ids:
        for model_id in models:
            url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format=mp3_44100_128"
            payload = json.dumps(
                {
                    "text": text,
                    "model_id": model_id,
                    "voice_settings": {
                        "stability": 0.48,
                        "similarity_boost": 0.82,
                        "style": 0.30,
                        "use_speaker_boost": True,
                    },
                }
            ).encode("utf-8")

            req = urllib.request.Request(
                url,
                data=payload,
                headers={
                    "xi-api-key": api_key,
                    "Content-Type": "application/json",
                    "Accept": "audio/mpeg",
                },
                method="POST",
            )
            try:
                with urllib.request.urlopen(req, timeout=45) as resp:
                    if resp.status == 200:
                        return resp.read(), voice_id, model_id
            except urllib.error.HTTPError as e:
                body = ""
                try:
                    body = e.read().decode("utf-8", errors="ignore")[:300]
                except Exception:
                    pass
                last_err = f"HTTP {e.code} ({voice_id}/{model_id}): {body}"
                if e.code == 402:
                    print(f"NOTE: Voice {voice_id} returned HTTP 402 (paid_plan_required for library voice). Falling back to next ElevenLabs voice...")
                    break
            except Exception as e:
                last_err = f"{voice_id}/{model_id}: {e}"
    raise RuntimeError(f"ElevenLabs failed for all voices/models. Last error: {last_err}")


def main():
    file_env = load_env_file(ENV_LOCAL_PATH)
    api_key = os.environ.get("ELEVENLABS_API_KEY") or file_env.get("ELEVENLABS_API_KEY", "")
    primary_voice = os.environ.get("ELEVENLABS_VOICE_ID") or file_env.get("ELEVENLABS_VOICE_ID", "qWWAqFomnJ99VwQLREfT")
    fallback_voice = os.environ.get("ELEVENLABS_FALLBACK_VOICE_ID") or file_env.get("ELEVENLABS_FALLBACK_VOICE_ID", "hpp4J3VqNfWAUOO0d1Us")
    preferred_model = os.environ.get("ELEVENLABS_MODEL_ID") or file_env.get("ELEVENLABS_MODEL_ID", "eleven_multilingual_v2")

    if not api_key:
        print("ERROR: ELEVENLABS_API_KEY not found in environment or .env.local", file=sys.stderr)
        sys.exit(1)

    candidate_voices = []
    for v in [primary_voice, fallback_voice, "cgSgspJ2msm6clMCkdW9"]:
        if v and v not in candidate_voices:
            candidate_voices.append(v)

    candidate_models = []
    for m in [preferred_model, "eleven_multilingual_v2", "eleven_flash_v2_5", "eleven_turbo_v2_5"]:
        if m and m not in candidate_models:
            candidate_models.append(m)

    os.makedirs(OUTPUT_DIR, exist_ok=True)
    locked_voice = None
    locked_model = None

    for key, text in AUDIO_CLIPS.items():
        voices_to_try = [locked_voice] if locked_voice else candidate_voices
        models_to_try = [locked_model] if locked_model else candidate_models
        audio_bytes, used_voice, used_model = synthesize_elevenlabs(text, api_key, voices_to_try, models_to_try)
        locked_voice = used_voice
        locked_model = used_model
        out_path = os.path.join(OUTPUT_DIR, f"{key}.mp3")
        with open(out_path, "wb") as fh:
            fh.write(audio_bytes)
        print(f"OK [{used_voice} / {used_model}] {key}.mp3 -> {len(audio_bytes)} bytes")

    print(f"DONE: Generated {len(AUDIO_CLIPS)} ElevenLabs voice clips using voice {locked_voice} ({locked_model})")


if __name__ == "__main__":
    main()
