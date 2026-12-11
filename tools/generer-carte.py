"""
Carte statique « nuit » de la page Contact (assets/images/contact/carte-dakar.jpg).

Assemble les tuiles OpenStreetMap autour d'un point, les passe en monochrome
sombre (océan noir, terres gris anthracite, vignette) et écrit un JPEG 2400×900.
Le centre de l'image = le point demandé : le repère CSS (.cmap__pin) s'y pose.

Usage (environnement : pip install opencv-python-headless numpy) :
    python tools/generer-carte.py assets/images/contact/carte-dakar.jpg [lat lon zoom]

Quand l'adresse exacte du cabinet sera connue, relancer avec ses coordonnées
(zoom 15-16 pour un quartier). Fond de carte © contributeurs OpenStreetMap
(licence ODbL) : la mention .cmap__credit doit rester affichée.
Politique d'usage des tuiles : usage ponctuel uniquement, les tuiles sont
mises en cache dans ./tuiles-osm/ pour ne pas les retélécharger.
"""
import math, os, urllib.request, sys, time
import numpy as np, cv2
lat, lon, z = (float(sys.argv[2]), float(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (14.6928, -17.4467, 14)
os.makedirs("tuiles-osm", exist_ok=True)
W, H = 2400, 900          # rendu final (2x pour écrans haute densité)
def px(lat, lon, z):
    n = 256 * 2**z
    x = (lon + 180) / 360 * n
    y = (1 - math.log(math.tan(math.radians(lat)) + 1/math.cos(math.radians(lat))) / math.pi) / 2 * n
    return x, y
cx, cy = px(lat, lon, z)
x0, y0 = int(cx - W/2), int(cy - H/2)
tx0, ty0, tx1, ty1 = x0//256, y0//256, (x0+W)//256, (y0+H)//256
canvas = np.zeros(((ty1-ty0+1)*256, (tx1-tx0+1)*256, 3), np.uint8)
n = 0
for ty in range(ty0, ty1+1):
    for tx in range(tx0, tx1+1):
        f = f'tuiles-osm/{z}-{tx}-{ty}.png'
        try: data = open(f,'rb').read()
        except FileNotFoundError:
            req = urllib.request.Request(f'https://tile.openstreetmap.org/{z}/{tx}/{ty}.png', headers={'User-Agent': 'static-site-map-builder/1.0 (one-off render)'})
            data = urllib.request.urlopen(req, timeout=20).read(); open(f,'wb').write(data); n += 1; time.sleep(0.2)
        img = cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_COLOR)
        canvas[(ty-ty0)*256:(ty-ty0+1)*256, (tx-tx0)*256:(tx-tx0+1)*256] = img
crop = canvas[y0-ty0*256:y0-ty0*256+H, x0-tx0*256:x0-tx0*256+W]
g = cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
# Inversion : fond clair -> nuit ; l'eau (plus foncée que la terre en N&B) devient plus claire,
# on l'assombrit à nouveau pour garder l'océan noir comme sur la charte.
inv = 1 - g
water = cv2.inRange(crop, (200, 200, 160), (235, 225, 190))   # bleu OSM (BGR)
inv = 0.06 + inv * 0.78
inv = np.clip((inv - 0.05) * 1.15 + 0.05, 0, 1)
out = (inv * 255).astype(np.uint8)
out[water > 0] = 10
out = cv2.GaussianBlur(out, (0, 0), 0.4)
# vignette douce vers les bords, fond #0d0d0d
yy, xx = np.mgrid[0:H, 0:W]
d = np.sqrt(((xx - W/2)/(W/2))**2 + ((yy - H/2)/(H/2))**2)
vig = np.clip(1.2 - 0.5*d, 0.45, 1)
out = np.maximum((out * vig).astype(np.uint8), 13)
cv2.imwrite(sys.argv[1], out, [cv2.IMWRITE_JPEG_QUALITY, 78, cv2.IMWRITE_JPEG_PROGRESSIVE, 1])
print('tuiles téléchargées', n, 'taille', out.shape)
