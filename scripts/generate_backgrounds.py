"""
Generates detailed 1280x720 16-bit retro arcade pixel-art backgrounds
for Erik's Symphony of Destruction into public/assets/backgrounds/.
"""

import math
import random
from pathlib import Path
from PIL import Image, ImageDraw

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "assets" / "backgrounds"


def vgradient(img: Image.Image, top_rgb, bot_rgb) -> None:
    d = ImageDraw.Draw(img)
    w, h = img.size
    for y in range(h):
        t = y / max(1, h - 1)
        r = int(top_rgb[0] + (bot_rgb[0] - top_rgb[0]) * t)
        g = int(top_rgb[1] + (bot_rgb[1] - top_rgb[1]) * t)
        b = int(top_rgb[2] + (bot_rgb[2] - top_rgb[2]) * t)
        d.line([(0, y), (w, y)], fill=(r, g, b))


def draw_pixel_rect(d: ImageDraw.ImageDraw, x0, y0, x1, y1, fill, outline=None):
    d.rectangle([x0, y0, x1, y1], fill=fill, outline=outline)


def make_title_bg() -> None:
    img = Image.new("RGB", (1280, 720))
    vgradient(img, (10, 6, 20), (75, 14, 18))
    d = ImageDraw.Draw(img)
    rng = random.Random(42)
    # Stars & embers
    for _ in range(90):
        x, y = rng.randint(0, 1279), rng.randint(0, 420)
        d.rectangle([x, y, x + 2, y + 2], fill=rng.choice([(255, 200, 120), (255, 90, 40), (190, 190, 230)]))
    # Jagged apocalyptic mountains
    pts = [(0, 520), (140, 360), (280, 450), (440, 310), (610, 430), (790, 290), (960, 420), (1120, 340), (1280, 460), (1280, 720), (0, 720)]
    d.polygon(pts, fill=(18, 12, 24))
    # Giant Marshall-style amp stacks left & right
    for sx in [30, 140, 1020, 1130]:
        draw_pixel_rect(d, sx, 340, sx + 100, 620, (24, 24, 32), (8, 8, 12))
        for sy in range(360, 600, 55):
            draw_pixel_rect(d, sx + 10, sy, sx + 90, sy + 44, (14, 14, 18), (60, 60, 75))
            d.ellipse([sx + 16, sy + 6, sx + 44, sy + 36], fill=(32, 32, 40), outline=(85, 85, 100))
            d.ellipse([sx + 56, sy + 6, sx + 84, sy + 36], fill=(32, 32, 40), outline=(85, 85, 100))
    # Stage floor
    draw_pixel_rect(d, 0, 590, 1280, 720, (20, 14, 22))
    d.line([(0, 590), (1280, 590)], fill=(230, 57, 38), width=4)
    img.save(OUT_DIR / "bg_title.png", "PNG")


def make_level1_alley() -> None:
    img = Image.new("RGB", (1280, 720))
    vgradient(img, (14, 12, 28), (38, 22, 36))
    d = ImageDraw.Draw(img)
    # Brick buildings
    for bx, bw, bh, col in [(0, 310, 590, (48, 24, 28)), (310, 290, 590, (36, 20, 26)), (680, 320, 590, (44, 22, 28)), (1000, 280, 590, (34, 18, 24))]:
        draw_pixel_rect(d, bx, 90, bx + bw, bh, col, (18, 10, 14))
        for y in range(110, 580, 24):
            off = 18 if (y // 24) % 2 else 0
            for x in range(bx + off, bx + bw - 20, 44):
                d.line([(x, y), (x + 32, y)], fill=(65, 32, 38), width=2)
    # Club door & neon sign
    draw_pixel_rect(d, 490, 330, 650, 590, (20, 18, 24), (80, 80, 95))
    draw_pixel_rect(d, 430, 220, 710, 285, (18, 8, 14), (255, 60, 40))
    d.rectangle([442, 232, 698, 273], outline=(255, 209, 71), width=3)
    # Concert posters
    for px, py, c in [(120, 310, (220, 50, 40)), (195, 330, (60, 180, 240)), (810, 300, (255, 190, 50)), (890, 325, (180, 60, 220))]:
        draw_pixel_rect(d, px, py, px + 56, py + 76, c, (15, 15, 20))
        draw_pixel_rect(d, px + 8, py + 12, px + 48, py + 44, (20, 20, 25))
    # Dumpster on left
    draw_pixel_rect(d, 45, 450, 210, 590, (28, 72, 46), (12, 28, 18))
    draw_pixel_rect(d, 40, 435, 215, 455, (20, 52, 34), (10, 20, 14))
    # Alley asphalt
    draw_pixel_rect(d, 0, 590, 1280, 720, (24, 22, 30))
    d.line([(0, 590), (1280, 590)], fill=(95, 45, 50), width=4)
    img.save(OUT_DIR / "bg_level1_alley.png", "PNG")


def make_level2_city() -> None:
    img = Image.new("RGB", (1280, 720))
    vgradient(img, (10, 16, 42), (48, 32, 54))
    d = ImageDraw.Draw(img)
    rng = random.Random(202)
    # Skyscrapers
    for bx in range(0, 1280, 115):
        bh = rng.randint(140, 380)
        bw = rng.randint(85, 112)
        col = (24 + (bx % 3) * 6, 28 + (bx % 2) * 8, 48)
        draw_pixel_rect(d, bx, 590 - bh, bx + bw, 590, col, (12, 14, 24))
        for wy in range(590 - bh + 18, 560, 26):
            for wx in range(bx + 12, bx + bw - 16, 20):
                lit = rng.random() < 0.35
                wcol = (107, 230, 255) if lit else (14, 18, 30)
                draw_pixel_rect(d, wx, wy, wx + 10, wy + 14, wcol)
    # Corporate Propaganda Billboard
    draw_pixel_rect(d, 420, 190, 860, 330, (16, 22, 42), (120, 140, 180))
    draw_pixel_rect(d, 434, 204, 846, 316, (26, 42, 84))
    d.ellipse([605, 222, 675, 292], outline=(107, 230, 255), width=4)
    # Ruined street & burning car silhouette
    draw_pixel_rect(d, 960, 515, 1160, 590, (32, 26, 34), (14, 12, 18))
    draw_pixel_rect(d, 1000, 480, 1110, 518, (40, 34, 44))
    draw_pixel_rect(d, 0, 590, 1280, 720, (22, 24, 34))
    d.line([(0, 590), (1280, 590)], fill=(107, 230, 255), width=4)
    img.save(OUT_DIR / "bg_level2_city.png", "PNG")


def make_level3_toxic() -> None:
    img = Image.new("RGB", (1280, 720))
    vgradient(img, (8, 22, 16), (22, 56, 30))
    d = ImageDraw.Draw(img)
    # Industrial pipes & catwalks
    for py in [110, 165, 420]:
        draw_pixel_rect(d, 0, py, 1280, py + 24, (36, 44, 42), (16, 20, 18))
    for px in [150, 460, 820, 1110]:
        draw_pixel_rect(d, px, 60, px + 34, 590, (30, 38, 36), (14, 18, 16))
    # Radioactive vats
    for vx in [220, 920]:
        draw_pixel_rect(d, vx, 300, vx + 140, 590, (28, 36, 34), (12, 16, 14))
        draw_pixel_rect(d, vx + 18, 330, vx + 122, 540, (20, 110, 45), (57, 211, 83))
    # Toxic waste barrels
    for bx in [60, 125, 1150]:
        draw_pixel_rect(d, bx, 510, bx + 52, 590, (57, 175, 70), (18, 45, 22))
        d.line([(bx, 535), (bx + 52, 535)], fill=(20, 40, 20), width=4)
        d.line([(bx, 565), (bx + 52, 565)], fill=(20, 40, 20), width=4)
    # Grated floor with green glow
    draw_pixel_rect(d, 0, 590, 1280, 720, (18, 28, 22))
    d.line([(0, 590), (1280, 590)], fill=(57, 211, 83), width=4)
    img.save(OUT_DIR / "bg_level3_toxic.png", "PNG")


def make_level4_fortress() -> None:
    img = Image.new("RGB", (1280, 720))
    vgradient(img, (16, 10, 18), (48, 20, 18))
    d = ImageDraw.Draw(img)
    # Heavy steel fortress walls & pillars
    for px in [60, 340, 900, 1170]:
        draw_pixel_rect(d, px, 0, px + 56, 590, (38, 34, 42), (16, 14, 20))
    # Giant Doomsday Countdown Clock housing (center)
    draw_pixel_rect(d, 440, 120, 840, 320, (22, 20, 26), (110, 55, 35))
    draw_pixel_rect(d, 460, 140, 820, 300, (12, 8, 12), (255, 122, 26))
    # Computer terminals
    for tx in [155, 1015]:
        draw_pixel_rect(d, tx, 410, tx + 115, 590, (32, 34, 44), (14, 14, 20))
        draw_pixel_rect(d, tx + 14, 430, tx + 101, 490, (16, 60, 75), (107, 230, 255))
    draw_pixel_rect(d, 0, 590, 1280, 720, (24, 20, 24))
    d.line([(0, 590), (1280, 590)], fill=(255, 122, 26), width=4)
    img.save(OUT_DIR / "bg_level4_fortress.png", "PNG")


def make_level5_stage() -> None:
    img = Image.new("RGB", (1280, 720))
    vgradient(img, (18, 6, 22), (96, 16, 24))
    d = ImageDraw.Draw(img)
    # Apocalyptic skyline
    pts = [(0, 480), (180, 320), (350, 430), (540, 270), (730, 410), (920, 260), (1100, 390), (1280, 310), (1280, 590), (0, 590)]
    d.polygon(pts, fill=(24, 10, 24))
    # Towering speaker stacks on both sides
    for sx in [20, 130, 1030, 1140]:
        draw_pixel_rect(d, sx, 220, sx + 105, 590, (20, 18, 26), (8, 8, 12))
        for sy in range(240, 570, 68):
            draw_pixel_rect(d, sx + 10, sy, sx + 95, sy + 56, (12, 12, 16), (70, 30, 45))
            d.ellipse([sx + 16, sy + 8, sx + 48, sy + 44], fill=(28, 24, 34), outline=(140, 40, 55))
            d.ellipse([sx + 56, sy + 8, sx + 88, sy + 44], fill=(28, 24, 34), outline=(140, 40, 55))
    # Stage truss
    draw_pixel_rect(d, 0, 52, 1280, 78, (30, 26, 36), (12, 10, 16))
    draw_pixel_rect(d, 0, 590, 1280, 720, (22, 12, 20))
    d.line([(0, 590), (1280, 590)], fill=(255, 209, 71), width=4)
    img.save(OUT_DIR / "bg_level5_stage.png", "PNG")


def make_final_victory_bg() -> None:
    img = Image.new("RGB", (1280, 720))
    vgradient(img, (14, 12, 38), (110, 32, 42))
    d = ImageDraw.Draw(img)
    # Stadium spotlights
    d.polygon([(180, 0), (320, 0), (580, 590), (420, 590)], fill=(65, 35, 55))
    d.polygon([(960, 0), (1100, 0), (860, 590), (700, 590)], fill=(65, 35, 55))
    # Massive cheering crowd silhouettes
    rng = random.Random(777)
    for cx in range(0, 1280, 22):
        h = rng.randint(60, 105)
        d.ellipse([cx - 8, 590 - h, cx + 10, 590 - h + 18], fill=(10, 8, 14))
        d.rectangle([cx - 10, 590 - h + 16, cx + 12, 590], fill=(10, 8, 14))
        if rng.random() < 0.65:
            d.line([(cx - 8, 590 - h + 22), (cx - 14, 590 - h - 10)], fill=(10, 8, 14), width=4)
            d.line([(cx + 10, 590 - h + 22), (cx + 16, 590 - h - 10)], fill=(10, 8, 14), width=4)
    draw_pixel_rect(d, 0, 590, 1280, 720, (20, 14, 24))
    d.line([(0, 590), (1280, 590)], fill=(255, 209, 71), width=4)
    img.save(OUT_DIR / "bg_final_victory.png", "PNG")


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    make_title_bg()
    make_level1_alley()
    make_level2_city()
    make_level3_toxic()
    make_level4_fortress()
    make_level5_stage()
    make_final_victory_bg()
    print("Generated 7 1280x720 backgrounds in public/assets/backgrounds/")


if __name__ == "__main__":
    main()
