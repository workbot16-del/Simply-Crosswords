"""Generate 12 unique 1280x800 backgrounds for Simply Crosswords (fast PIL ops only)."""
import math
import os
import random

OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "backgrounds"))
W, H = 1280, 800


def lerp(a, b, t):
    return (int(a[0] + (b[0] - a[0]) * t), int(a[1] + (b[1] - a[1]) * t), int(a[2] + (b[2] - a[2]) * t))


def vgrad(top, bottom):
    from PIL import Image
    strip = Image.new("RGB", (1, H))
    strip.putdata([lerp(top, bottom, y / (H - 1)) for y in range(H)])
    return strip.resize((W, H))


def edge_shade(im, layers=5, max_alpha=70):
    """Soft darkened edges without per-pixel loops."""
    from PIL import Image, ImageDraw
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    step_x, step_y = W // 28, H // 28
    for i in range(layers):
        a = int(max_alpha * (i + 1) / layers / layers)
        inset = i * 2
        d.rectangle([inset, inset, W - inset, H - inset], outline=(0, 0, 0, a), width=max(step_x, step_y) * 2)
    return Image.alpha_composite(im.convert("RGBA"), ov).convert("RGB")


def dots(im, n, color, rmin, rmax, seed, alpha=(60, 170)):
    from PIL import ImageDraw
    rnd = random.Random(seed)
    d = ImageDraw.Draw(im, "RGBA")
    for _ in range(n):
        x, y = rnd.randint(0, W), rnd.randint(0, H)
        r = rnd.randint(rmin, rmax)
        a = rnd.randint(*alpha) if isinstance(alpha, tuple) else alpha
        c = color + (a,) if len(color) == 3 else color
        d.ellipse([x - r, y - r, x + r, y + r], fill=c)
    return im


def speckle(im, n, seed, light=True):
    from PIL import ImageDraw
    rnd = random.Random(seed)
    d = ImageDraw.Draw(im, "RGBA")
    for _ in range(n):
        x, y = rnd.randint(0, W), rnd.randint(0, H)
        c = (255, 255, 255, 26) if light else (0, 0, 0, 30)
        d.point((x, y), fill=c)
        if rnd.random() < 0.3:
            d.point((x + 1, y), fill=c)
    return im


def hlines(im, color, step, width=2, seed=0, wobble=0):
    from PIL import ImageDraw
    rnd = random.Random(seed)
    d = ImageDraw.Draw(im)
    y = 0
    while y < H:
        off = rnd.randint(-wobble, wobble) if wobble else 0
        d.line([0, y + off, W, y + off], fill=color, width=width)
        y += step
    return im


def vlines(im, color, step, width=2, seed=0, wobble=0):
    from PIL import ImageDraw
    rnd = random.Random(seed)
    d = ImageDraw.Draw(im)
    x = 0
    while x < W:
        off = rnd.randint(-wobble, wobble) if wobble else 0
        d.line([x + off, 0, x + off, H], fill=color, width=width)
        x += step
    return im


def curves(im, color, amp, waves, width=3, seed=0, gap=90):
    from PIL import ImageDraw
    rnd = random.Random(seed + 1)
    d = ImageDraw.Draw(im)
    phase = rnd.random() * 6.28
    for base in range(-gap, H + gap, gap):
        pts = [(x, base + amp * math.sin(x / W * 6.28 * waves + phase)) for x in range(0, W + 1, 16)]
        d.line(pts, fill=color, width=width)
    return im


def diamonds(im, color, step, width=2):
    from PIL import ImageDraw
    d = ImageDraw.Draw(im)
    r = step // 2
    for gy in range(-1, H // step + 2):
        for gx in range(-1, W // step + 2):
            cx, cy = gx * step + (r if gy % 2 else 0), gy * step
            d.line([cx, cy - r, cx + r, cy, cx, cy + r, cx - r, cy, cx, cy - r], fill=color, width=width)
    return im


def frame(im, color, width=20, inset=30):
    from PIL import ImageDraw
    d = ImageDraw.Draw(im)
    d.rectangle([inset, inset, W - inset, H - inset], outline=color, width=width)
    d.rectangle([inset + width + 10, inset + width + 10,
                 W - inset - width - 10, H - inset - width - 10], outline=color, width=3)
    return im


def save(im, name):
    os.makedirs(OUT, exist_ok=True)
    p = os.path.join(OUT, name)
    im.save(p, "PNG")
    print("wrote", p, im.size, flush=True)


def b01_midnight_library():
    im = vgrad((10, 14, 34), (34, 24, 60))
    im = hlines(im, (176, 141, 79), 64, width=5, seed=11, wobble=2)
    im = vlines(im, (176, 141, 79), 96, width=3, seed=12, wobble=2)
    im = dots(im, 260, (240, 220, 160), 1, 3, seed=13)
    save(edge_shade(im, 6, 120), "midnight-library.png")


def b02_sunrise_dunes():
    im = vgrad((255, 183, 120), (214, 92, 122))
    im = curves(im, (255, 226, 178), 26, 2, width=9, seed=21, gap=70)
    im = curves(im, (198, 84, 110), 20, 3, width=5, seed=22, gap=110)
    im = dots(im, 60, (255, 250, 230), 2, 5, seed=23)
    save(edge_shade(im, 4, 60), "sunrise-dunes.png")


def b03_ocean_tide():
    im = vgrad((14, 92, 110), (8, 38, 74))
    im = curves(im, (64, 190, 200), 18, 4, width=4, seed=31, gap=80)
    im = curves(im, (16, 70, 96), 14, 5, width=6, seed=32, gap=120)
    im = vlines(im, (150, 220, 228), 80, width=1, seed=33)
    im = dots(im, 90, (200, 245, 250), 1, 3, seed=34)
    save(edge_shade(im, 5, 100), "ocean-tide.png")


def b04_forest_canopy():
    im = vgrad((24, 84, 52), (10, 34, 26))
    im = dots(im, 420, (52, 150, 92), 6, 22, seed=41, alpha=(90, 150))
    im = dots(im, 200, (120, 200, 140), 3, 10, seed=42, alpha=(70, 130))
    im = dots(im, 120, (220, 240, 190), 1, 3, seed=43)
    save(edge_shade(im, 6, 120), "forest-canopy.png")


def b05_lavender_mist():
    im = vgrad((88, 70, 140), (196, 160, 210))
    im = dots(im, 160, (230, 210, 245), 14, 46, seed=51, alpha=(40, 90))
    im = dots(im, 160, (110, 90, 170), 10, 34, seed=52, alpha=(40, 90))
    im = dots(im, 140, (255, 255, 255), 1, 3, seed=53)
    save(edge_shade(im, 4, 50), "lavender-mist.png")


def b06_charcoal_slate():
    im = vgrad((58, 62, 66), (26, 28, 30))
    im = hlines(im, (120, 128, 134), 40, width=1, seed=61)
    im = vlines(im, (120, 128, 134), 40, width=1, seed=62)
    im = hlines(im, (200, 150, 90), 200, width=2, seed=63)
    im = dots(im, 200, (0, 0, 0), 1, 4, seed=64, alpha=(50, 110))
    save(edge_shade(im, 5, 110), "charcoal-slate.png")


def b07_emerald_felt():
    im = vgrad((46, 107, 70), (22, 58, 40))
    im = speckle(im, 2600, seed=71, light=False)
    im = speckle(im, 1600, seed=72, light=True)
    im = dots(im, 300, (30, 80, 52), 2, 8, seed=73, alpha=(50, 100))
    im = dots(im, 120, (150, 200, 160), 1, 2, seed=74)
    save(edge_shade(im, 6, 120), "emerald-felt.png")


def b08_royal_indigo():
    im = vgrad((48, 58, 150), (22, 24, 70))
    diamonds(im, (140, 150, 220), 72, width=2)
    im = dots(im, 200, (220, 200, 130), 1, 3, seed=82)
    save(edge_shade(im, 5, 110), "royal-indigo.png")


def b09_desert_parchment():
    im = vgrad((226, 205, 168), (196, 168, 122))
    im = speckle(im, 2400, seed=91, light=False)
    im = dots(im, 500, (170, 140, 100), 1, 3, seed=92, alpha=(40, 90))
    frame(im, (122, 88, 52))
    save(edge_shade(im, 4, 60), "desert-parchment.png")


def b10_cherry_blossom():
    from PIL import ImageDraw
    im = vgrad((250, 214, 226), (232, 150, 178))
    rnd = random.Random(101)
    d = ImageDraw.Draw(im, "RGBA")
    for _ in range(7):
        x0, y0 = rnd.randint(0, W), rnd.randint(0, H)
        pts = [(x0 + i * 40, y0 + int(40 * math.sin(i / 3 + x0))) for i in range(12)]
        d.line(pts, fill=(120, 70, 80, 200), width=7)
    im = dots(im, 260, (255, 240, 246), 3, 9, seed=102, alpha=(90, 160))
    im = dots(im, 160, (230, 120, 150), 2, 6, seed=103, alpha=(90, 160))
    save(edge_shade(im, 4, 45), "cherry-blossom.png")


def b11_arctic_frost():
    im = vgrad((214, 232, 240), (150, 184, 206))
    im = vlines(im, (255, 255, 255), 56, width=3, seed=111, wobble=14)
    im = dots(im, 320, (255, 255, 255), 2, 7, seed=112, alpha=(80, 160))
    im = dots(im, 120, (170, 200, 220), 1, 3, seed=113)
    save(edge_shade(im, 4, 40), "arctic-frost.png")


def b12_ember_night():
    im = vgrad((66, 20, 24), (16, 10, 14))
    im = dots(im, 240, (255, 122, 40), 1, 5, seed=121)
    im = dots(im, 140, (255, 200, 90), 1, 3, seed=122)
    im = dots(im, 90, (120, 30, 30), 6, 20, seed=123, alpha=(60, 120))
    save(edge_shade(im, 6, 130), "ember-night.png")


if __name__ == "__main__":
    b01_midnight_library()
    b02_sunrise_dunes()
    b03_ocean_tide()
    b04_forest_canopy()
    b05_lavender_mist()
    b06_charcoal_slate()
    b07_emerald_felt()
    b08_royal_indigo()
    b09_desert_parchment()
    b10_cherry_blossom()
    b11_arctic_frost()
    b12_ember_night()
    print("done:", sorted(os.listdir(OUT)), flush=True)
