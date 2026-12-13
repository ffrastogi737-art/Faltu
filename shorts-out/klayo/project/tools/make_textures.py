# Builds the product textures from the owner's reference photo (../product-photo.png): label wraps in cylinder space, carton front (perspective-corrected), wordmark with alpha.
import numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import map_coordinates, gaussian_filter1d
import os, json
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'tex'); os.makedirs(OUT, exist_ok=True)
P = np.asarray(Image.open(os.path.join(HERE, '..', '..', 'product-photo.png')).convert('RGB')).astype(np.float32)
CX, R = 491.5, 187.0

def samp(xs, ys):  # xs, ys: 2D arrays of source coords -> HxWx3
    return np.stack([map_coordinates(P[..., c], [ys, xs], order=3, mode='nearest') for c in range(3)], -1)

# ---- shade profile along theta (pure orange rows 465..485) ----
th = np.radians(np.arange(-80, 81, 2.0))
prof = []
for a in th:
    x = CX + R * np.sin(a); col = P[465:485, int(round(x)) - 1:int(round(x)) + 2].mean((0, 1)); prof.append(col @ [0.299, 0.587, 0.114])
prof = np.array(prof); prof = gaussian_filter1d(prof, 2); shade_th = prof / prof[len(prof) // 2]
def shade(a): return np.interp(np.degrees(a), np.degrees(th), np.clip(shade_th, 0.55, 1.25))

def wrap(y0, y1, radius, name, scale=2.0, front=72.0, mirror_rows=None):
    """cylinder-space wrap texture for photo rows y0..y1: u = theta (-180..180), front +-`front` deg resampled from the photo, rest = clean edge colour."""
    Wt, Ht = 2048, int((y1 - y0) * scale)
    ys = np.linspace(y0, y1, Ht)[:, None] * np.ones((1, Wt)); a = (np.arange(Wt) / Wt - 0.5) * 2 * np.pi  # theta: 0 = front
    af = np.clip(a, -np.radians(front), np.radians(front))
    xs = CX + radius * np.sin(af)[None, :] * np.ones((Ht, 1))
    img = samp(xs, ys)
    img /= np.maximum(shade(af), 0.5)[None, :, None] / 1.0
    # clean edge colour per row (theta +-front), used for the back
    e0 = int((0.5 + np.radians(58) / (2 * np.pi)) * Wt); e1 = int((0.5 + np.radians(52) / (2 * np.pi)) * Wt)
    edge = img[:, e1:e0].mean(1)  # Ht x 3, clean strip theta 52..58 deg
    edge = gaussian_filter1d(edge, 1.5, axis=0)
    m = (np.abs(a) > np.radians(front))[None, :, None]
    img = np.where(m, edge[:, None, :], img)
    if mirror_rows is not None:  # rows below mirror_rows: left side = mirror of right side (the clear seal overlaps the left edge in the photo)
        r0 = int((mirror_rows - y0) * scale)
        left = (a < -np.radians(30))[None, :]
        mir = img[:, ::-1, :]
        sel = np.zeros_like(img[..., 0], bool); sel[r0:, :] = left[0][None, :]
        img = np.where(sel[..., None], mir, img)
    # feather the seam between front and back (a few degrees)
    Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(1.2, 60, 2)).save(os.path.join(OUT, name))
    return Wt, Ht

wrap(112 + 350 - 350 + 350, 112 + 350 + 0, 187, '_x.png') if False else None
# rows (photo coords = crop y + 350): neck 372..460, body 460..912, base 912..1020
wrap(374, 462, 176.5, 'neck_wrap.png', front=66)
wrap(462, 912, 187.0, 'body_wrap.png', front=66)

# base ring colour + dome colour + palette samples
def mean(x0, y0, x1, y1): return [int(v) for v in P[y0:y1, x0:x1].reshape(-1, 3).mean(0)]
pal = {'orange': mean(330, 465, 360, 485), 'baseorange': mean(420, 975, 560, 1000), 'dome': mean(400, 290, 560, 340), 'lilac_label': mean(330, 840, 370, 860),
       'box_purple': mean(690, 560, 700, 640), 'box_orange': mean(700, 160, 740, 190), 'box_cream': mean(720, 600, 760, 640), 'bg_lilac': mean(900, 40, 1100, 90)}
json.dump(pal, open(os.path.join(OUT, 'palette.json'), 'w')); print(pal)

# ---- wordmark with alpha from the carton's logo (white on orange) incl. the leaf and the (R) mark ----
lg = P[196:306, 745:1004]
m = lg.min(2); alpha = np.clip((m - 85) / (215 - 85), 0, 1)
bg = np.array([240, 130, 40], np.float32); a3 = np.maximum(alpha, 0.05)[..., None]
col = np.clip((lg - (1 - alpha)[..., None] * bg) / a3, 0, 255)
rgba = np.zeros(lg.shape[:2] + (4,), np.uint8); rgba[..., :3] = col.astype(np.uint8); rgba[..., 3] = (alpha * 255).astype(np.uint8)
im = Image.fromarray(rgba, 'RGBA'); bb = im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox(); print('logo bbox', bb)
im = im.crop((max(0, bb[0] - 6), max(0, bb[1] - 6), bb[2] + 6, bb[3] + 6)); im = im.resize((im.width * 4, im.height * 4), Image.LANCZOS); im.save(os.path.join(OUT, 'logo.png')); print(im.size)

# ---- cap top: tone-on-tone embossed wordmark from the stick's label wordmark ----
lg2 = P[495:580, 385:620]; m2 = lg2.min(2); a2 = np.clip((m2 - 120) / (225 - 120), 0, 1)
Hc = 1024; cap = np.zeros((Hc, Hc, 3), np.float32); base = np.array(pal['orange'], np.float32)
yy, xx = np.mgrid[0:Hc, 0:Hc]; rr = np.hypot(xx - Hc / 2, yy - Hc / 2) / (Hc / 2)
cap[:] = base * (1.0 - 0.10 * rr[..., None] ** 2)
al = Image.fromarray((a2 * 255).astype(np.uint8)).resize((int(235 * 2.7), int(85 * 2.7)), Image.LANCZOS)
mask = Image.new('L', (Hc, Hc), 0); mask.paste(al, ((Hc - al.width) // 2, (Hc - al.height) // 2 - 8)); mask = mask.filter(ImageFilter.GaussianBlur(1.2))
mk = np.asarray(mask).astype(np.float32) / 255
cap = cap * (1 - 0.0) + (np.array([255, 170, 90], np.float32) - base) * 0.30 * mk[..., None]
Image.fromarray(np.clip(cap, 0, 255).astype(np.uint8)).save(os.path.join(OUT, 'cap_top.png'))
Image.fromarray((mk * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2)).save(os.path.join(OUT, 'cap_bump.png'))

# ---- carton front: rectify the quad ----
C = (670, 90)
quad = [(C[0] + 12, C[1] + 47), (C[0] + 500, C[1] + 15), (C[0] + 503, C[1] + 928), (C[0] + 12, C[1] + 925)]  # TL TR BR BL
src = Image.open(os.path.join(HERE, '..', '..', 'product-photo.png')).convert('RGB')
Wc, Hc2 = 1000, int(1000 * 900 / 490)
front = src.transform((Wc, Hc2), Image.QUAD, (quad[0][0], quad[0][1], quad[3][0], quad[3][1], quad[2][0], quad[2][1], quad[1][0], quad[1][1]), Image.BICUBIC)
front = front.filter(ImageFilter.UnsharpMask(1.5, 70, 2)); front.save(os.path.join(OUT, 'carton_front.png')); print('carton', front.size)
