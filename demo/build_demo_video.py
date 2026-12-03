"""Build a 1920x1080 ~65s narrated Devpost demo video for ShipGuard Rovo ($120K+ Codegeist 2026)."""

from __future__ import annotations

import asyncio
import http.server
import json
import socketserver
import subprocess
import threading
from pathlib import Path

import edge_tts
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DEMO_DIR = ROOT / "demo"
FRAMES_DIR = DEMO_DIR / "frames"
AUDIO_DIR = DEMO_DIR / "audio"
OUTPUT_MP4 = DEMO_DIR / "shipguard_demo_1080p.mp4"

VOICE = "en-US-AndrewNeural"
W, H = 1920, 1080

SCENES = [
    {
        "id": "01_clean",
        "tag": "01 / 04  •  ATLASSIAN CODEGEIST 2026 · SHIPGUARD ROVO",
        "title": "ShipGuard Rovo: Context-Aware Release Readiness Gate for Jira, Confluence & MCP",
        "subtitle": "Clean Release (ENG-402): Verified runbook & rollback steps -> 100/100 READY_TO_SHIP.",
        "narration": (
            "Engineers ship blind when release risk signals live across Jira tickets, Confluence "
            "runbooks, and incident graphs. ShipGuard Rovo unifies Atlassian Teamwork Graph, "
            "runbook drift detection, and Rovo MCP tooling into one instant release confidence gate."
        ),
    },
    {
        "id": "02_migration",
        "tag": "02 / 04  •  SCHEMA MIGRATION & ZERO-TEST BLOCKER",
        "title": "Detect Runbook Drift, Schema Mutations & Teamwork Graph Fan-Out Before Prod",
        "subtitle": "HOLD_FOR_REVIEW on DATA-18: Uncovered SQL migration + 420 LOC with zero tests + 5 downstream services.",
        "narration": (
            "When a release modifies database migrations across 420 untested lines and five "
            "downstream services, ShipGuard flags runbook drift, exposes the blast radius, "
            "and generates structured Rovo MCP JSON for coding agents and CI gates."
        ),
    },
    {
        "id": "03_blocked",
        "tag": "03 / 04  •  P1 INCIDENT BLOCKER & TEAMWORK GRAPH",
        "title": "Block High-Risk Deployments Tied to Active P1 Incidents & Missing Rollbacks",
        "subtitle": "CRITICAL Blast Radius on ENG-409: Unresolved P1 incident + missing rollback steps -> HOLD_FOR_REVIEW.",
        "narration": (
            "And when Teamwork Graph surfaces an unresolved P1 incident or a Confluence runbook "
            "missing rollback instructions, ShipGuard halts deployment automatically inside the "
            "Jira Issue Panel and Rovo Auditor workflow."
        ),
    },
    {
        "id": "04_outro",
        "tag": "04 / 04  •  OPEN SOURCE · FORGE + ROVO AGENT + MCP · 8 / 8 TESTS PASSING",
        "title": "Built for Atlassian Forge: jira:issuePanel + rovo:agent + rovo:mcp",
        "subtitle": "github.com/briantrivo/shipguard-rovo  •  briantrivo.github.io/shipguard-rovo/",
        "narration": (
            "ShipGuard Rovo is verified by eight deterministic release-gate tests and runs "
            "live in the browser sandbox on GitHub Pages with Forge manifest wiring ready to deploy. "
            "Ship with confidence."
        ),
    },
]


def load_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    for p in (
        ["C:/Windows/Fonts/segoeuib.ttf", "C:/Windows/Fonts/arialbd.ttf"]
        if bold
        else ["C:/Windows/Fonts/segoeui.ttf", "C:/Windows/Fonts/arial.ttf"]
    ):
        if Path(p).exists():
            return ImageFont.truetype(p, size=size)
    return ImageFont.load_default()


def start_static_server() -> tuple[socketserver.TCPServer, int]:
    class QuietHandler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(ROOT / "src" / "ui"), **kwargs)
        def log_message(self, format, *args):
            pass

    httpd = socketserver.TCPServer(("127.0.0.1", 0), QuietHandler)
    port = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, port


def capture_screenshots(base_url: str) -> dict[str, Path]:
    FRAMES_DIR.mkdir(parents=True, exist_ok=True)
    shots: dict[str, Path] = {}
    with sync_playwright() as p:
        browser = None
        for ch in ("chrome", "msedge", None):
            try:
                browser = p.chromium.launch(headless=True, **({"channel": ch} if ch else {}))
                break
            except Exception:
                continue
        if browser is None:
            raise RuntimeError("No Chromium/Chrome/Edge browser available.")
        page = browser.new_page(viewport={"width": 1280, "height": 860}, device_scale_factor=1.25)
        page.goto(base_url, wait_until="networkidle")
        page.wait_for_selector("#scoreVal", timeout=10000)
        page.wait_for_timeout(300)

        for key, fn_call in [
            ("01_clean", "loadPreset('clean')"),
            ("02_migration", "loadPreset('migration')"),
            ("03_blocked", "loadPreset('blocked')"),
        ]:
            page.evaluate(fn_call)
            page.wait_for_timeout(250)
            out = FRAMES_DIR / f"raw_{key}.png"
            page.screenshot(path=str(out))
            shots[key] = out
        browser.close()
    return shots


def compose_slide(sc: dict[str, str], shot_path: Path | None, out_path: Path) -> None:
    img = Image.new("RGB", (W, H), (11, 18, 32))
    draw = ImageDraw.Draw(img)
    draw.rectangle([0, 0, W, 118], fill=(18, 28, 47))
    draw.line([0, 118, W, 118], fill=(35, 51, 84), width=2)

    f_tag = load_font(20, bold=True)
    f_title = load_font(33, bold=True)
    f_sub = load_font(22, bold=False)
    f_big = load_font(44, bold=True)
    f_med = load_font(26, bold=True)
    f_mono = load_font(23, bold=False)

    draw.text((54, 18), sc["tag"], fill=(38, 132, 255), font=f_tag)
    draw.text((54, 52), sc["title"], fill=(230, 237, 247), font=f_title)

    if shot_path and shot_path.exists():
        shot = Image.open(shot_path).convert("RGB")
        max_w, max_h = W - 108, H - 252
        scale = min(max_w / shot.width, max_h / shot.height)
        nw, nh = int(shot.width * scale), int(shot.height * scale)
        x0, y0 = (W - nw) // 2, 136 + (max_h - nh) // 2
        draw.rounded_rectangle([x0 - 4, y0 - 4, x0 + nw + 4, y0 + nh + 4], radius=14, outline=(38, 132, 255), width=3)
        img.paste(shot.resize((nw, nh), Image.Resampling.LANCZOS), (x0, y0))
    else:
        draw.rounded_rectangle([80, 155, W - 80, H - 135], radius=24, fill=(18, 28, 47), outline=(35, 51, 84), width=3)
        draw.text((130, 200), "ShipGuard Rovo — Atlassian Codegeist 2026 ($120K+)", fill=(54, 179, 126), font=f_big)
        bullets = [
            "1. Three Atlassian Forge Surfaces: jira:issuePanel + rovo:agent + rovo:mcp",
            "2. Teamwork Graph Integration: P1/P2 incident blocking + downstream fan-out penalty",
            "3. Confluence Runbook Drift Detector: Windows/POSIX path matching & rollback audit",
            "4. Verified Risk Engine: 8 / 8 deterministic Node unit tests passing",
            "5. Interactive Custom UI Panel: https://briantrivo.github.io/shipguard-rovo/",
            "6. Public Repository: https://github.com/briantrivo/shipguard-rovo",
        ]
        y = 310
        for b in bullets:
            draw.text((138, y), b, fill=(230, 237, 247), font=f_med if "Interactive" in b or "Public" in b else f_mono)
            y += 74

    draw.rectangle([0, H - 92, W, H], fill=(18, 28, 47))
    draw.line([0, H - 92, W, H - 92], fill=(35, 51, 84), width=2)
    draw.text((54, H - 62), sc["subtitle"], fill=(210, 224, 245), font=f_sub)
    img.save(out_path, quality=95)


async def synth_all() -> dict[str, Path]:
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    out: dict[str, Path] = {}
    for sc in SCENES:
        mp3 = AUDIO_DIR / f"{sc['id']}.mp3"
        await edge_tts.Communicate(sc["narration"], VOICE, rate="+4%").save(str(mp3))
        out[sc["id"]] = mp3
    return out


def ffprobe_dur(path: Path) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        text=True,
    ).strip()
    return float(out)


def main() -> None:
    httpd, port = start_static_server()
    try:
        shots = capture_screenshots(f"http://127.0.0.1:{port}/index.html")
    finally:
        httpd.shutdown()

    audios = asyncio.run(synth_all())
    segs: list[Path] = []
    durs: dict[str, float] = {}
    for sc in SCENES:
        sid = sc["id"]
        slide = FRAMES_DIR / f"slide_{sid}.png"
        compose_slide(sc, shots.get(sid), slide)
        dur = ffprobe_dur(audios[sid]) + 0.55
        durs[sid] = round(dur, 2)
        seg = FRAMES_DIR / f"seg_{sid}.mp4"
        subprocess.run(
            [
                "ffmpeg", "-y", "-loop", "1", "-i", str(slide), "-i", str(audios[sid]),
                "-c:v", "libx264", "-tune", "stillimage", "-c:a", "aac", "-b:a", "192k",
                "-pix_fmt", "yuv420p", "-vf", f"scale={W}:{H}", "-t", f"{dur:.3f}", "-shortest", str(seg),
            ],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        segs.append(seg)

    concat_txt = FRAMES_DIR / "concat.txt"
    concat_txt.write_text("\n".join(f"file '{s.resolve().as_posix()}'" for s in segs), encoding="utf-8")
    subprocess.run(
        ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_txt), "-c:v", "libx264", "-c:a", "aac", "-movflags", "+faststart", str(OUTPUT_MP4)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    print(json.dumps({
        "output": str(OUTPUT_MP4),
        "total_duration_sec": round(ffprobe_dur(OUTPUT_MP4), 2),
        "size_mb": round(OUTPUT_MP4.stat().st_size / (1024 * 1024), 2),
        "scene_durations": durs,
    }, indent=2))


if __name__ == "__main__":
    main()
