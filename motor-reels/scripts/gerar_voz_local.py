"""Gera a narração de cada cena com uma voz neural que roda aqui mesmo (Kokoro, sem chave de API).

Uso: python3 scripts/gerar_voz_local.py [VOZ] [VELOCIDADE]
Vozes em português: pm_alex, pm_santa (masculinas), pf_dora (feminina).
Na primeira vez, instala kokoro-onnx e baixa o modelo (~350 MB) em modelos/.
"""
import json, os, subprocess, sys, urllib.request

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
VOZ = sys.argv[1] if len(sys.argv) > 1 else "pm_alex"
VEL = float(sys.argv[2]) if len(sys.argv) > 2 else 1.1
FPS = 30
MOD = os.path.join(RAIZ, "modelos")
BASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"

try:
    from kokoro_onnx import Kokoro
    import soundfile as sf
except ImportError:
    subprocess.check_call([sys.executable, "-m", "pip", "install", "-q", "--break-system-packages", "kokoro-onnx", "soundfile"])
    from kokoro_onnx import Kokoro
    import soundfile as sf

os.makedirs(MOD, exist_ok=True)
for nome in ["kokoro-v1.0.onnx", "voices-v1.0.bin"]:
    destino = os.path.join(MOD, nome.replace("-v1.0", ""))
    if not os.path.exists(destino):
        print("baixando", nome); urllib.request.urlretrieve(BASE + nome, destino)

k = Kokoro(os.path.join(MOD, "kokoro.onnx"), os.path.join(MOD, "voices.bin"))
roteiro = json.load(open(os.path.join(RAIZ, "roteiro-narracao.json"), encoding="utf-8"))
os.makedirs(os.path.join(RAIZ, "public", "narracao"), exist_ok=True)

saida = {}
for cena, texto in roteiro.items():
    audio, sr = k.create(texto, voice=VOZ, speed=VEL, lang="pt-br")
    wav = os.path.join(RAIZ, "public", "narracao", f"{cena}.wav")
    sf.write(wav, audio, sr)
    # corta silêncio do começo/fim e normaliza o volume
    mp3 = wav[:-4] + ".mp3"
    subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", wav, "-af",
        "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-15:TP=-1.5",
        "-ar", "44100", "-b:a", "160k", mp3])
    os.remove(wav)
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3]))
    saida[cena] = {"arquivo": f"narracao/{cena}.mp3", "frames": int(dur * FPS) + 1}
    print(f"{cena}: {dur:.2f}s  {texto}")

json.dump(saida, open(os.path.join(RAIZ, "src", "narracao.json"), "w"), indent=2)
print("ok -> src/narracao.json")
