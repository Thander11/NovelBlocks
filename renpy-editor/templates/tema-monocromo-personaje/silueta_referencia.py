"""Reference for how the silhouettes of the «tema-monocromo-personaje» theme are made.

NovelBlocks should do the same in JavaScript when applying the template
(sharp or a canvas). Kept here only as the proven recipe.

Usage: python silueta_referencia.py <sprite.png> <out.png> [height]
"""
import sys
from PIL import Image

ALPHA_THRESHOLD = 40  # semi-transparent edge pixels below this are dropped


def make_silhouette(src, dst, height=760):
    im = Image.open(src).convert("RGBA")
    alpha = im.getchannel("A").point(lambda x: 255 if x > ALPHA_THRESHOLD else 0)
    alpha = alpha.crop(alpha.getbbox())                    # trim the empty margins
    out = Image.new("RGBA", alpha.size, (255, 255, 255, 0))
    out.putalpha(alpha)                                    # white shape; Ren'Py tints it
    w, h = out.size
    out = out.resize((round(w * height / h), height), Image.LANCZOS)
    out.save(dst, optimize=True)


if __name__ == "__main__":
    make_silhouette(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 760)
