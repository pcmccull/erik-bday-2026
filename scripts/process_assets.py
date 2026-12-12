"""
Asset Post-Processing Pipeline for Erik's Symphony of Destruction.
Reads raw generated images from the artifact directory, chroma-keys #FF00FF magenta
backgrounds to clean RGBA transparency, slices & foot-aligns sprite sheets into
uniform 128x128 (or 160x160) grids, resizes portraits & 1280x720 backgrounds,
and generates crisp pixel-art VFX sprites under public/assets/effects/.
"""

import glob
import os
from pathlib import Path
from typing import Optional
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
ARTIFACT_DIR = Path(
    r"C:\Users\phil\.gemini\antigravity\brain\218e8a45-10ee-4e6d-b96e-55d28c8bb4eb"
)
OUT_DIR = ROOT / "public" / "assets"


def find_latest(pattern: str) -> Optional[Path]:
    matches = sorted(ARTIFACT_DIR.glob(pattern), key=lambda p: p.stat().st_mtime)
    return matches[-1] if matches else None


def chroma_key_magenta(img: Image.Image) -> Image.Image:
    """Convert solid/near-magenta (#FF00FF) pixels to transparent with edge spill cleanup."""
    rgba = img.convert("RGBA")
    px = rgba.load()
    w, h = rgba.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            # Distance from pure magenta (255, 0, 255)
            magenta_score = (r + b) * 0.5 - g
            if r > 150 and b > 150 and g < 110 and magenta_score > 75:
                px[x, y] = (0, 0, 0, 0)
            elif r > 130 and b > 130 and g < 140 and magenta_score > 45:
                # Soft anti-spill on fringe pixels
                alpha = max(0, min(255, int(255 - (magenta_score - 45) * 4)))
                new_r = min(r, int(g + 25))
                new_b = min(b, int(g + 25))
                px[x, y] = (new_r, g, new_b, alpha)
    return rgba


def process_portrait(src: Path, dest: Path, size: int = 256) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    img = Image.open(src).convert("RGBA")
    w, h = img.size
    side = min(w, h)
    left = (w - side) // 2
    top = (h - side) // 2
    cropped = img.crop((left, top, left + side, top + side))
    resized = cropped.resize((size, size), Image.Resampling.LANCZOS)
    resized.save(dest, "PNG")
    print(f"Saved portrait: {dest}")


def process_background(src: Path, dest: Path, w: int = 1280, h: int = 720) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    img = Image.open(src).convert("RGB")
    src_w, src_h = img.size
    target_ratio = w / h
    src_ratio = src_w / src_h
    if src_ratio > target_ratio:
        new_w = int(src_h * target_ratio)
        left = (src_w - new_w) // 2
        img = img.crop((left, 0, left + new_w, src_h))
    else:
        new_h = int(src_w / target_ratio)
        top = (src_h - new_h) // 2
        img = img.crop((0, top, src_w, top + new_h))
    resized = img.resize((w, h), Image.Resampling.LANCZOS)
    resized.save(dest, "PNG")
    print(f"Saved background: {dest}")


def process_cutout(src: Path, dest: Path, max_w: int, max_h: int) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    img = chroma_key_magenta(Image.open(src))
    bbox = img.getbbox()
    if bbox:
        img = img.crop(bbox)
    img.thumbnail((max_w, max_h), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (img.width, img.height), (0, 0, 0, 0))
    canvas.paste(img, (0, 0), img)
    canvas.save(dest, "PNG")
    print(f"Saved cutout: {dest} ({canvas.size})")


def process_spritesheet(
    src: Path, dest: Path, cols: int, rows: int, frame_size: int
) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    raw = Image.open(src)
    rgba = chroma_key_magenta(raw)
    src_w, src_h = rgba.size
    cell_w = src_w / cols
    cell_h = src_h / rows

    out_sheet = Image.new("RGBA", (cols * frame_size, rows * frame_size), (0, 0, 0, 0))

    for r in range(rows):
        for c in range(cols):
            x0 = int(round(c * cell_w))
            y0 = int(round(r * cell_h))
            x1 = int(round((c + 1) * cell_w))
            y1 = int(round((r + 1) * cell_h))
            cell = rgba.crop((x0, y0, x1, y1))
            bbox = cell.getbbox()
            if not bbox:
                continue
            sprite = cell.crop(bbox)
            # Fit sprite cleanly into frame_size with margin, bottom-aligned to baseline
            max_inner = int(frame_size * 0.9)
            scale = min(max_inner / sprite.width, max_inner / sprite.height)
            new_w = max(1, int(round(sprite.width * scale)))
            new_h = max(1, int(round(sprite.height * scale)))
            resized = sprite.resize((new_w, new_h), Image.Resampling.NEAREST)

            dst_x = c * frame_size + (frame_size - new_w) // 2
            dst_y = r * frame_size + (frame_size - 4 - new_h)
            out_sheet.paste(resized, (dst_x, dst_y), resized)

    out_sheet.save(dest, "PNG")
    print(f"Saved spritesheet: {dest} ({out_sheet.size})")


def generate_vfx_sprites() -> None:
    fx_dir = OUT_DIR / "effects"
    fx_dir.mkdir(parents=True, exist_ok=True)

    # 1. Spark particle (16x16)
    spark = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    d = ImageDraw.Draw(spark)
    d.polygon([(8, 0), (10, 6), (16, 8), (10, 10), (8, 16), (6, 10), (0, 8), (6, 6)], fill=(255, 215, 80, 255))
    d.rectangle([6, 6, 10, 10], fill=(255, 255, 240, 255))
    spark.save(fx_dir / "fx_spark.png")

    # 2. Flame puff (32x32)
    flame = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    d = ImageDraw.Draw(flame)
    d.ellipse([4, 6, 28, 30], fill=(230, 50, 20, 210))
    d.ellipse([8, 10, 24, 28], fill=(255, 130, 25, 235))
    d.ellipse([11, 15, 21, 27], fill=(255, 235, 110, 255))
    flame.save(fx_dir / "fx_flame.png")

    # 3. Toxic orb (40x40)
    toxic = Image.new("RGBA", (40, 40), (0, 0, 0, 0))
    d = ImageDraw.Draw(toxic)
    d.ellipse([2, 2, 38, 38], fill=(35, 180, 60, 170))
    d.ellipse([7, 7, 33, 33], fill=(57, 211, 83, 230))
    d.ellipse([13, 13, 27, 27], fill=(195, 255, 130, 255))
    toxic.save(fx_dir / "fx_toxic_orb.png")

    # 4. Soundwave arc (48x96)
    wave = Image.new("RGBA", (48, 96), (0, 0, 0, 0))
    d = ImageDraw.Draw(wave)
    d.arc([4, 4, 44, 92], start=-75, end=75, fill=(255, 80, 40, 240), width=8)
    d.arc([10, 10, 40, 86], start=-70, end=70, fill=(255, 220, 90, 255), width=4)
    wave.save(fx_dir / "fx_soundwave.png")

    # 5. Paperwork projectile (36x28)
    paper = Image.new("RGBA", (36, 28), (0, 0, 0, 0))
    d = ImageDraw.Draw(paper)
    d.polygon([(4, 4), (32, 2), (28, 24), (2, 22)], fill=(242, 245, 250, 255), outline=(40, 50, 75, 255))
    d.line([(8, 9), (26, 8)], fill=(80, 100, 140, 255), width=2)
    d.line([(7, 14), (24, 13)], fill=(200, 50, 50, 255), width=2)
    d.line([(6, 19), (20, 18)], fill=(80, 100, 140, 255), width=2)
    paper.save(fx_dir / "fx_paperwork.png")

    # 6. Energy blast (48x48)
    blast = Image.new("RGBA", (48, 48), (0, 0, 0, 0))
    d = ImageDraw.Draw(blast)
    d.ellipse([2, 2, 46, 46], fill=(107, 230, 255, 175))
    d.ellipse([9, 9, 39, 39], fill=(184, 77, 255, 230))
    d.ellipse([16, 16, 32, 32], fill=(255, 255, 255, 255))
    blast.save(fx_dir / "fx_energy_blast.png")

    print("Generated pixel-art VFX sprites in public/assets/effects/")


def main() -> None:
    # Erik
    if p := find_latest("erik_portrait_*.jpg"):
        process_portrait(p, OUT_DIR / "characters" / "erik_portrait.png", 256)
    if p := find_latest("erik_title_*.jpg"):
        process_cutout(p, OUT_DIR / "characters" / "erik_title.png", 520, 540)
    if p := find_latest("erik_sheet_v3_*.jpg"):
        process_spritesheet(p, OUT_DIR / "characters" / "erik_sheet.png", 5, 4, 128)

    # UI Logo
    if p := find_latest("title_logo_*.jpg"):
        process_cutout(p, OUT_DIR / "ui" / "title_logo.png", 860, 320)

    # Bosses
    boss_sheets = [
        ("angry_bouncer_spritesheet_*.jpg", "bouncer_sheet.png", 128),
        ("corporate_overlord_spritesheet_*.jpg", "overlord_sheet.png", 128),
        ("toxic_reaper_sprite_sheet_*.jpg", "reaper_sheet.png", 128),
        ("doomsday_machine_spritesheet_*.jpg", "doomsday_sheet.png", 160),
        ("metal_tyrant_spritesheet_*.jpg", "tyrant_sheet.png", 160),
    ]
    for pattern, out_name, fsize in boss_sheets:
        if p := find_latest(pattern):
            process_spritesheet(p, OUT_DIR / "enemies" / out_name, 4, 3, fsize)

    boss_portraits = [
        ("bouncer_portrait_*.jpg", "bouncer_portrait.png", "bouncer_sheet.png", 128, (90, 18, 22)),
        ("overlord_portrait_*.jpg", "overlord_portrait.png", "overlord_sheet.png", 128, (22, 34, 86)),
        ("reaper_portrait_*.jpg", "reaper_portrait.png", "reaper_sheet.png", 128, (18, 64, 28)),
        ("doomsday_portrait_*.jpg", "doomsday_portrait.png", "doomsday_sheet.png", 160, (86, 40, 14)),
        ("metal_tyrant_portrait_v2_*.jpg", "tyrant_portrait.png", "tyrant_sheet.png", 160, (78, 12, 36)),
    ]
    for pattern, out_name, sheet_name, fsize, bg_rgb in boss_portraits:
        if p := find_latest(pattern):
            process_portrait(p, OUT_DIR / "enemies" / out_name, 256)
        else:
            # Extract crisp upper-body portrait from pose 0 of the processed boss sheet
            sheet_path = OUT_DIR / "enemies" / sheet_name
            if sheet_path.exists():
                sheet = Image.open(sheet_path).convert("RGBA")
                pose0 = sheet.crop((0, 0, fsize, fsize))
                bbox = pose0.getbbox()
                if bbox:
                    crop_h = max(32, int((bbox[3] - bbox[1]) * 0.62))
                    head = pose0.crop((bbox[0], bbox[1], bbox[2], bbox[1] + crop_h))
                else:
                    head = pose0
                canvas = Image.new("RGBA", (256, 256), bg_rgb + (255,))
                cd = ImageDraw.Draw(canvas)
                for y in range(256):
                    shade = 1.0 - (y / 256.0) * 0.45
                    cd.line([(0, y), (255, y)], fill=(int(bg_rgb[0] * shade), int(bg_rgb[1] * shade), int(bg_rgb[2] * shade), 255))
                # Subtle diagonal arcade energy streaks
                cd.line([(0, 220), (256, 36)], fill=(min(255, bg_rgb[0] + 38), min(255, bg_rgb[1] + 22), min(255, bg_rgb[2] + 32), 255), width=10)
                cd.line([(0, 250), (256, 70)], fill=(min(255, bg_rgb[0] + 22), min(255, bg_rgb[1] + 14), min(255, bg_rgb[2] + 20), 255), width=5)
                scale = min(232 / max(1, head.width), 232 / max(1, head.height))
                nw = max(1, int(round(head.width * scale)))
                nh = max(1, int(round(head.height * scale)))
                head = head.resize((nw, nh), Image.Resampling.NEAREST)
                hx = (256 - nw) // 2
                hy = 256 - nh
                canvas.paste(head, (hx, hy), head)
                canvas.save(OUT_DIR / "enemies" / out_name, "PNG")
                print(f"Extracted boss portrait from sheet: {OUT_DIR / 'enemies' / out_name}")

    # Backgrounds
    bgs = [
        ("bg_title_*.jpg", "bg_title.png"),
        ("bg_level1_*.jpg", "bg_level1_alley.png"),
        ("bg_level2_*.jpg", "bg_level2_city.png"),
        ("bg_level3_*.jpg", "bg_level3_toxic.png"),
        ("bg_level4_*.jpg", "bg_level4_fortress.png"),
        ("bg_level5_*.jpg", "bg_level5_stage.png"),
        ("bg_final_victory_*.jpg", "bg_final_victory.png"),
    ]
    for pattern, out_name in bgs:
        if p := find_latest(pattern):
            process_background(p, OUT_DIR / "backgrounds" / out_name, 1280, 720)

    generate_vfx_sprites()


if __name__ == "__main__":
    main()
