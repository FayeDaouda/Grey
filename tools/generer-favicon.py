"""
Favicons à partir du monogramme G (assets/images/identite/logo.png).

  - 16, 32, 48 px (favicon.ico, favicon-32.png) : silhouette pleine, seule
    lisible à cette taille ;
  - 180 (apple-touch-icon), 192, 512 px : tracé fidèle au logo, épaissi.
Blanc sur noir de la charte (#0D0D0D).

Usage (pip install opencv-python-headless numpy pillow) :
    python tools/generer-favicon.py assets/images/identite/logo.png assets/images/identite/favicon
"""
import sys, numpy as np, cv2
from PIL import Image
src, dest = sys.argv[1], sys.argv[2]
img = cv2.imread(src, cv2.IMREAD_UNCHANGED)
if img.shape[2] == 4:
    a = img[:, :, 3].astype(np.float32) / 255
    dark = (255 - cv2.cvtColor(img[:, :, :3], cv2.COLOR_BGR2GRAY)).astype(np.float32) / 255
    ink = a * np.maximum(dark, 0.0) if dark.max() > 0.2 else a
else:
    ink = (255 - cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)).astype(np.float32) / 255
ys, xs = np.where(ink > 0.3)
y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
ink = ink[y0:y1+1, x0:x1+1]
h, w = ink.shape
side = int(max(h, w) * 1.36)               # marge autour du monogramme
canvas = np.zeros((side, side), np.float32)
oy, ox = (side - h) // 2, (side - w) // 2
canvas[oy:oy+h, ox:ox+w] = ink
def plein():
    # silhouette pleine : toutes les zones fermées du tracé remplies
    b = (canvas > 0.3).astype(np.uint8) * 255
    b = cv2.morphologyEx(cv2.dilate(b, np.ones((3, 3), np.uint8)), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
    cs, _ = cv2.findContours(b, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    f = np.zeros_like(b)
    for c in cs: cv2.drawContours(f, [c], -1, 255, thickness=cv2.FILLED)
    return f.astype(np.float32) / 255
def rendu(px, epaisseur, solide=False):
    m = plein() if solide else canvas.copy()
    k = max(1, int(round(side * epaisseur)))
    m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
    m = cv2.resize(m, (px, px), interpolation=cv2.INTER_AREA)
    m = np.clip(m * 1.15, 0, 1)
    bg = np.array([13, 13, 13], np.float32); fg = np.array([255, 255, 255], np.float32)
    rgb = (bg + (fg - bg) * m[..., None]).astype(np.uint8)
    return Image.fromarray(rgb, 'RGB')
# trait plus épais pour les petites tailles
petits = {16: rendu(16, 0.01, True), 32: rendu(32, 0.008, True), 48: rendu(48, 0.006, True)}
petits[32].save(dest + '/favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)], append_images=[petits[16], petits[48]])
petits[32].save(dest + '/favicon-32.png')
rendu(180, 0.012).save(dest + '/apple-touch-icon.png')
rendu(512, 0.008).save(dest + '/icon-512.png')
rendu(192, 0.011).save(dest + '/icon-192.png')
print('ok', img.shape)
