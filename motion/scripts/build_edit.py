"""Cut, colour-correct and reframe the interview clips for the TikTok edit.

Reads word-level transcripts (faster-whisper JSON) and an edit list of
source time ranges, removes pauses inside each range, renders each piece
as a 1080x1920 H.264 segment with the clip's correction LUT, and writes
public/interview/manifest.json for the Remotion composition.

Usage: python3 scripts/build_edit.py <footage_dir>
"""

import json
import os
import subprocess
import sys

FOOTAGE = sys.argv[1] if len(sys.argv) > 1 else "/home/user/footage"
OUT_DIR = os.path.join(os.path.dirname(__file__), "..", "public", "interview")
FPS = 30
GAP = 0.28  # pauses longer than this get cut
PAD_IN, PAD_OUT = 0.06, 0.14

CLIPS = {
    "c1": "DJI_20261128204137_0922_D",
    "c2": "DJI_20261128204543_0924_D",
    "c3": "DJI_20261128204820_0925_D",
    "c4": "DJI_20261128205002_0926_D",
    "c5": "DJI_20261128205357_0927_D",
    "c6": "DJI_20261128205742_0930_D",
    "c7": "DJI_20261128205921_0932_D",
}

# Colours stay exactly as shot: the client preferred the original look over
# both an automatic LUT correction and a gentle manual one.
GRADE = {clip: "null" for clip in CLIPS}

# (clip, speaker label, [source ranges in seconds], keep pauses?)
# The interviewer's introduction plays uncut, start to question.
EDIT = [
    # Tight on the interviewer so the first answerer is not visible yet.
    ("c1", "", [(0.80, 13.75)], True, {"zooms": (2.1, 2.1), "cx": 0.745, "top": 0.12}),
    ("c2", "Bruder Diego", [(5.70, 9.10)], False, {}),
    ("c3", "Bruder Elvis", [(7.90, 8.45), (8.88, 10.50)], False, {}),
    ("c1", "Bruder Davino", [(19.20, 29.85), (31.78, 36.20)], False, {}),
    ("c7", "Pastor Boulanger", [(5.80, 12.45), (12.95, 20.95), (24.55, 25.60)], False, {}),
    ("c5", "Pastor Koni", [(41.50, 49.55), (50.55, 53.75), (59.00, 65.75)], False, {}),
    # Her head sits at the very top of the frame: shrink the picture and fill
    # above with a blurred copy so the question bar stays clear of her head.
    ("c4", "Schwester Sitta", [(7.75, 8.80), (10.20, 12.40), (13.55, 18.50), (20.15, 21.60)], False,
     {"shrink": (0.84, 0.90)}),
]

FIXES = {"un": "und", "Coni,": "Koni,"}


def clean(word: str) -> str:
    w = word.replace("‎", "").replace("‒", "").strip()
    return FIXES.get(w, w)


def words_in(clip, a, b):
    data = json.load(open(os.path.join(FOOTAGE, "tx", CLIPS[clip] + ".json")))
    out = []
    for seg in data:
        for w in seg["words"]:
            t = clean(w["w"])
            if t and w["s"] >= a - 0.05 and w["s"] < b:
                out.append({"w": t, "s": w["s"], "e": min(w["e"], b)})
    return out


def split_on_pauses(words):
    """Group consecutive words; start a new group after a pause > GAP."""
    groups, cur = [], []
    for w in words:
        if cur and w["s"] - cur[-1]["e"] > GAP:
            groups.append(cur)
            cur = []
        cur.append(w)
    if cur:
        groups.append(cur)
    return groups


def render(src, grade, start, end, zoom, path, cx=0.5, top=None, shrink=None):
    if shrink:
        # Zoom out beyond the source: picture scaled down, anchored to the
        # bottom, blurred copy of the same frame filling the space around it.
        w = int(1080 * shrink) // 2 * 2
        h = int(1920 * shrink) // 2 * 2
        vf = (
            f"{grade},split[a][b];"
            f"[a]scale=1080:1920,boxblur=40:2,eq=brightness=-0.08[bg];"
            f"[b]scale={w}:{h}:flags=lanczos[fg];"
            f"[bg][fg]overlay=(W-w)/2:H-h,fps={FPS},format=yuv420p"
        )
        return _encode(src, start, end, vf, path)
    # Crop a 9:16 window (zoomed) around the faces, then scale to 1080x1920.
    cw = int(1728 / zoom) // 2 * 2
    ch = int(3072 / zoom) // 2 * 2
    x = min(max(0, int(1728 * cx - cw / 2)), 1728 - cw)
    y = int(3072 * top) if top is not None else int((3072 - ch) * 0.28)
    y = min(y, 3072 - ch)
    vf = (
        f"{grade},crop={cw}:{ch}:{x}:{y},scale=1080:1920:flags=lanczos,"
        f"fps={FPS},format=yuv420p"
    )
    return _encode(src, start, end, vf, path)


def _encode(src, start, end, vf, path):
    dur = end - start
    af =f"afade=t=in:d=0.02,afade=t=out:st={max(0, dur - 0.03):.3f}:d=0.03"
    subprocess.run(
        [
            "ffmpeg", "-v", "error", "-y", "-ss", f"{start:.3f}", "-i", src,
            "-t", f"{dur:.3f}", "-vf", vf, "-af", af,
            "-c:v", "libx264", "-preset", "medium", "-crf", "16",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", path,
        ],
        check=True,
    )


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    pieces = []
    n = 0
    for clip, speaker, ranges, keep_pauses, framing in EDIT:
        src = os.path.join(FOOTAGE, CLIPS[clip] + ".MP4")
        shots = []
        for a, b in ranges:
            words = words_in(clip, a, b)
            for g in ([words] if keep_pauses else split_on_pauses(words)):
                start = max(0.0, g[0]["s"] - PAD_IN)
                end = g[-1]["e"] + PAD_OUT
                frames = round((end - start) * FPS)
                end = start + frames / FPS
                name = f"s{n:02d}.mp4"
                alt = len(shots) % 2
                zoom = framing.get("zooms", (1.22, 1.42))[alt]
                shrink = framing["shrink"][alt] if "shrink" in framing else None
                render(src, GRADE[clip], start, end, zoom, os.path.join(OUT_DIR, name),
                       cx=framing.get("cx", 0.5), top=framing.get("top"), shrink=shrink)
                shots.append({
                    "file": f"interview/{name}",
                    "frames": frames,
                    "words": [
                        {"w": w["w"], "s": round(w["s"] - start, 3), "e": round(w["e"] - start, 3)}
                        for w in g
                    ],
                })
                print(name, clip, f"{start:.2f}-{end:.2f}", " ".join(w["w"] for w in g), flush=True)
                n += 1
        pieces.append({"speaker": speaker, "shots": shots})
    total = sum(s["frames"] for p in pieces for s in p["shots"])
    json.dump({"fps": FPS, "frames": total, "pieces": pieces},
              open(os.path.join(OUT_DIR, "manifest.json"), "w"), ensure_ascii=False, indent=1)
    print(f"total {total / FPS:.1f}s in {n} shots")


if __name__ == "__main__":
    main()
