"""Narration for one daily video, with Kokoro-82M (Apache-2.0, runs offline).

  python -I vo/make.py posts/<name>.json out/daily/<name>.props.json

Reads each beat's "say" line, writes public/vo/<name>/<i>.wav, and writes a copy
of the post in which every spoken beat has "voice" (the file) and is at least as
long as its line. The video is rendered from that copy, so the words set the pace.

Needs $KOKORO_HOME (default ~/.cache/kokoro) holding .venv and models/.
"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

VOICE = os.environ.get("VO_VOICE", "am_michael")
SPEED = float(os.environ.get("VO_SPEED", "1.1"))
LEAD, TAIL = 0.3, 0.55  # seconds of quiet before and after each line

home = os.environ.get("KOKORO_HOME", os.path.expanduser("~/.cache/kokoro"))
src, dst = sys.argv[1], sys.argv[2]
name = os.path.splitext(os.path.basename(src))[0]
here = os.path.dirname(os.path.abspath(__file__))
out = os.path.join(here, "..", "public", "vo", name)
os.makedirs(out, exist_ok=True)

post = json.load(open(src, encoding="utf-8"))
kokoro = Kokoro(os.path.join(home, "models/kokoro-v1.0.onnx"), os.path.join(home, "models/voices-v1.0.bin"))

def trim(x, sr, floor=0.01):
    loud = np.where(np.abs(x) > floor)[0]
    if len(loud) == 0:
        return x
    return x[max(0, loud[0] - int(0.02 * sr)): min(len(x), loud[-1] + int(0.08 * sr))]

for i, beat in enumerate(post["beats"]):
    line = beat.get("say")
    if not line:
        continue
    x, sr = kokoro.create(line, voice=VOICE, speed=SPEED, lang="en-us")
    x = trim(x, sr)
    seconds = len(x) / sr
    raw, wav = os.path.join(out, f"{i}.raw.wav"), os.path.join(out, f"{i}.wav")
    sf.write(raw, x, sr)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af",
        "highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5",
        "-ar", "44100", "-ac", "1", wav], check=True)
    os.remove(raw)
    beat["voice"] = f"vo/{name}/{i}.wav"
    beat["seconds"] = round(max(beat["seconds"], LEAD + seconds + TAIL), 2)
    print(f"{i} {seconds:5.2f}s -> beat {beat['seconds']}s  {line}")

os.makedirs(os.path.dirname(os.path.abspath(dst)), exist_ok=True)
json.dump(post, open(dst, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
