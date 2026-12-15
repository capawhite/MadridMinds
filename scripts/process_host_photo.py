#!/usr/bin/env python3
"""
Export host portrait assets into photos/web/.

Source: photos/RuyMoraMadridMinds.png (B&W full portrait)
Outputs:
  - ruy-host.jpg       full 4:5 frame, no crop (~900×1125)
  - ruy-host-thumb.jpg face/head-shoulders square (~288×288)

Neutral grade only — do NOT run through process_event_photos.enhance()
(that cool cast is for yellow indoor event photos).

Run from repo root:
  python3 scripts/process_host_photo.py
"""
from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageEnhance, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "photos" / "RuyMoraMadridMinds.png"
WEB = ROOT / "photos" / "web"

# Full portrait fit
HOST_MAX = (900, 1125)

# Face-tight square on source pixels (headroom kept; left-biased subject)
THUMB_BOX = (30, 0, 850, 820)  # left, top, right, bottom on 1122×1402 source
THUMB_SIZE = 288


def mild_bw(im: Image.Image) -> Image.Image:
    """Light contrast + sharpen for a neutral B&W portrait. No channel shift."""
    out = ImageOps.autocontrast(im, cutoff=0.5)
    out = Image.blend(im, out, 0.25)
    out = ImageEnhance.Contrast(out).enhance(1.04)
    out = ImageEnhance.Sharpness(out).enhance(1.08)
    out = out.filter(ImageFilter.UnsharpMask(radius=1.0, percent=55, threshold=3))
    return out


def fit_max(im: Image.Image, max_w: int, max_h: int) -> Image.Image:
    out = im.copy()
    out.thumbnail((max_w, max_h), Image.Resampling.LANCZOS)
    return out


def save(im: Image.Image, name: str) -> None:
    WEB.mkdir(parents=True, exist_ok=True)
    dst = WEB / name
    im.save(dst, quality=82, optimize=True, progressive=True)
    print(f"wrote {dst.relative_to(ROOT)} ({im.size[0]}x{im.size[1]})")


def main() -> None:
    if not SRC.exists():
        raise FileNotFoundError(SRC)

    base = mild_bw(Image.open(SRC).convert("RGB"))

    host = fit_max(base, *HOST_MAX)
    save(host, "ruy-host.jpg")

    l, t, r, b = THUMB_BOX
    side = min(r - l, b - t)
    thumb = base.crop((l, t, l + side, t + side)).resize(
        (THUMB_SIZE, THUMB_SIZE), Image.Resampling.LANCZOS
    )
    save(thumb, "ruy-host-thumb.jpg")


if __name__ == "__main__":
    main()
