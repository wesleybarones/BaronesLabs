"""Gera a narração de cada cena com a ElevenLabs e grava src/narracao.json.

Uso: python3 scripts/gerar_narracao.py [VOICE_ID]
A chave da ElevenLabs é injetada pelo proxy do ambiente (cabeçalho xi-api-key),
ou pode vir da variável ELEVENLABS_API_KEY.
"""
import json, os, subprocess, sys, urllib.request

RAIZ = os.path.join(os.path.dirname(__file__), "..")
VOZ = sys.argv[1] if len(sys.argv) > 1 else "pNInz6obpgDQGcFmaJgB"
FPS = 30
roteiro = json.load(open(os.path.join(RAIZ, "roteiro-narracao.json"), encoding="utf-8"))
os.makedirs(os.path.join(RAIZ, "public", "narracao"), exist_ok=True)

saida = {}
for cena, texto in roteiro.items():
    arq = f"narracao/{cena}.mp3"
    caminho = os.path.join(RAIZ, "public", arq)
    corpo = json.dumps({
        "text": texto,
        "model_id": "eleven_multilingual_v2",
        "voice_settings": {"stability": 0.45, "similarity_boost": 0.8, "style": 0.35, "use_speaker_boost": True},
    }).encode()
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{VOZ}?output_format=mp3_44100_128",
        data=corpo,
        headers={"Content-Type": "application/json", "xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy")},
    )
    with urllib.request.urlopen(req) as r, open(caminho, "wb") as f:
        f.write(r.read())
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", caminho]))
    saida[cena] = {"arquivo": arq, "frames": int(dur * FPS) + 1}
    print(f"{cena}: {dur:.2f}s  {texto}")

json.dump(saida, open(os.path.join(RAIZ, "src", "narracao.json"), "w"), indent=2)
print("ok -> src/narracao.json")
