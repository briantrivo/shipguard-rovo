"""Render pixel-exact Atlassian Marketplace logos (512x512, 144x144) and banner (1120x548) for ShipGuard Rovo."""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)

SANS_BOLD = "C:/Windows/Fonts/segoeuib.ttf"
SANS_REG = "C:/Windows/Fonts/segoeui.ttf"


def fnt(path: str, size: int):
    try:
        return ImageFont.truetype(path, size)
    except OSError:
        return ImageFont.load_default()


BG = (9, 13, 22)
PANEL = (15, 23, 42)
BORDER = (34, 48, 76)
BLUE = (56, 189, 248)
EMERALD = (52, 211, 153)
AMBER = (251, 191, 36)
WHITE = (248, 250, 252)
MUTED = (148, 163, 184)


def draw_centered_text(d, text, cx, y, font, fill):
    bbox = d.textbbox((0, 0), text, font=font)
    w = bbox[2] - bbox[0]
    d.text((cx - w // 2, y), text, font=font, fill=fill)


def render_logos():
    img = Image.new("RGB", (512, 512), (10, 17, 34))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([24, 24, 488, 488], radius=96, fill=(14, 26, 52), outline=BLUE, width=8)
    # Deployment rocket/shield + check mark spaced cleanly above label
    d.polygon([(256, 68), (386, 120), (386, 232), (256, 362), (126, 232), (126, 120)], fill=(19, 39, 76), outline=BLUE, width=7)
    d.line([(186, 214), (234, 264), (332, 162)], fill=EMERALD, width=16, joint="curve")

    draw_centered_text(d, "SHIPGUARD", 256, 396, fnt(SANS_BOLD, 44), WHITE)

    p512 = ASSETS / "shipguard_logo_512x512.png"
    img.save(p512, "PNG", optimize=True)
    img144 = img.resize((144, 144), Image.Resampling.LANCZOS)
    img144.save(ASSETS / "shipguard_logo_144x144.png", "PNG", optimize=True)


def render_banner_1120x548():
    img = Image.new("RGB", (1120, 548), BG)
    d = ImageDraw.Draw(img)

    d.rounded_rectangle([24, 24, 1096, 524], radius=22, fill=PANEL, outline=BORDER, width=2)
    d.text((54, 46), "ShipGuard for Rovo", font=fnt(SANS_BOLD, 44), fill=WHITE)
    d.text((54, 102), "Atlassian Forge Release Readiness, Runbook Drift Auditor & Rovo MCP Server", font=fnt(SANS_REG, 22), fill=BLUE)

    pills = [
        ("Runs on Atlassian", "Zero External Data Egress", EMERALD),
        ("Jira + Confluence + Rovo", "rovo:agent + rovo:mcp", BLUE),
        ("10 / 10 Tests PASS", "Free Cloud Listing", AMBER),
    ]
    for i, (t1, t2, col) in enumerate(pills):
        x = 54 + i * 336
        d.rounded_rectangle([x, 152, x + 314, 232], radius=12, fill=(12, 19, 34), outline=col, width=2)
        d.text((x + 18, 166), t1, font=fnt(SANS_BOLD, 18), fill=col)
        d.text((x + 18, 194), t2, font=fnt(SANS_REG, 14), fill=MUTED)

    cards = [
        ("Release Readiness Gate", "Scores deployment confidence,\nblast radius & open incidents."),
        ("Confluence Runbook Audit", "Flags PR path changes missing\nrollback runbook documentation."),
        ("Rovo Agent & MCP Tools", "Exposes evaluate-release-readiness\n& check-runbook-drift actions."),
    ]
    cy0 = 266
    for i, (head, desc) in enumerate(cards):
        x = 54 + i * 336
        d.rounded_rectangle([x, cy0, x + 314, 488], radius=14, fill=(10, 16, 30), outline=BORDER, width=2)
        d.text((x + 20, cy0 + 22), head, font=fnt(SANS_BOLD, 19), fill=WHITE)
        d.text((x + 20, cy0 + 64), desc, font=fnt(SANS_REG, 15), fill=MUTED)

    img.save(ASSETS / "shipguard_banner_1120x548.png", "PNG", optimize=True)


if __name__ == "__main__":
    render_logos()
    render_banner_1120x548()
    print("RENDERED ShipGuard Marketplace assets cleanly")
