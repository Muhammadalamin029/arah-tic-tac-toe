import sys, os
from PIL import Image, ImageDraw

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
SS = 4  # supersampling
TEAL_TOP = (20, 150, 138); TEAL_BOT = (12, 94, 88)
WHITE = (255, 255, 255, 255); ORANGE = (240, 161, 94, 255)
GRID = (255, 255, 255, 70)

def symbol(size, content, mono=False):
    """Draw the tic-tac-toe glyph on a transparent canvas. content = fraction of canvas used."""
    S = size * SS
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    box = S * content
    x0 = (S - box) / 2; y0 = x0
    cell = box / 3
    lw = box * 0.045
    grid = WHITE if mono else GRID
    for i in (1, 2):
        p = x0 + cell * i
        d.rounded_rectangle([p - lw/2, y0, p + lw/2, y0 + box], radius=lw/2, fill=grid)
        d.rounded_rectangle([x0, p - lw/2, x0 + box, p + lw/2], radius=lw/2, fill=grid)
    def cx(i): return x0 + cell * (i % 3) + cell / 2
    def cy(i): return y0 + cell * (i // 3) + cell / 2
    mw = box * 0.085  # mark stroke
    r = cell * 0.30
    def X(i, col):
        x, y = cx(i), cy(i)
        for (a, b, c, e) in [(x-r, y-r, x+r, y+r), (x-r, y+r, x+r, y-r)]:
            d.line([(a, b), (c, e)], fill=col, width=int(mw))
            for px, py in [(a, b), (c, e)]:
                d.ellipse([px-mw/2, py-mw/2, px+mw/2, py+mw/2], fill=col)
    def O(i, col):
        x, y = cx(i), cy(i)
        d.ellipse([x-r-mw/2, y-r-mw/2, x+r+mw/2, y+r+mw/2], fill=col)
        d.ellipse([x-r+mw/2, y-r+mw/2, x+r-mw/2, y+r-mw/2], fill=(0, 0, 0, 0))
    o = WHITE if mono else ORANGE
    X(0, WHITE); O(4, o); X(8, WHITE); O(2, o)
    return img.resize((size, size), Image.LANCZOS)

def background(size, rounded=False):
    S = size
    bg = Image.new("RGBA", (S, S))
    d = ImageDraw.Draw(bg)
    for y in range(S):
        t = y / (S - 1)
        d.line([(0, y), (S, y)], fill=tuple(int(TEAL_TOP[k] + (TEAL_BOT[k] - TEAL_TOP[k]) * t) for k in range(3)) + (255,))
    return bg

# Expo legacy/iOS icon: full-bleed square, no transparency
icon = background(1024); icon.alpha_composite(symbol(1024, 0.62)); icon.convert("RGB").save(f"{OUT}/icon.png")
# Android adaptive: foreground inside the 66% safe zone, separate background
symbol(1024, 0.44).save(f"{OUT}/adaptive-icon.png")
background(1024).convert("RGB").save(f"{OUT}/adaptive-icon-background.png")
symbol(1024, 0.44, mono=True).save(f"{OUT}/adaptive-icon-monochrome.png")
# Splash glyph (shown on teal background)
symbol(1024, 0.9).save(f"{OUT}/splash-icon.png")
# Favicon for web
icon.resize((48, 48), Image.LANCZOS).convert("RGB").save(f"{OUT}/favicon.png")
