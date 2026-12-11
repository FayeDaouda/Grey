"""Filaires de projet (dessin d'architecte au trait blanc sur fond noir), calés sur la photo de la carte.

Deux couches, décrites par projet dans donnees/filaires.json :
  - "traits" : le dessin tracé (lignes, rectangles, vitrages, hachures, polylignes) en % de l'image.
    Chaque ligne horizontale ou verticale est recalée automatiquement sur l'arête réelle la plus
    proche (à ± "marge" %), donc le tracé tombe pile sur la photo au survol. Hiérarchie de traits :
    3 = silhouette, 2 = volumes et menuiseries, 1 = détails, 0 = hachures et reflets.
  - "detection" : couche automatique (bâtiments en perspective) : segments détectés dans la zone
    du bâtiment, redressés vers les points de fuite, fusionnés, débarrassés de la végétation.
Les deux peuvent se combiner ("force_detection" règle alors l'intensité de la couche automatique).

Usage (depuis la racine du site) :
  python3 -m venv .venv-outils && .venv-outils/bin/pip install opencv-python-headless numpy
  .venv-outils/bin/python tools/generer-filaire.py              # tous les filaires
  .venv-outils/bin/python tools/generer-filaire.py villa-saly   # un seul
  .venv-outils/bin/python tools/generer-filaire.py villa-saly --controle /tmp/controle.jpg
      (--controle : la photo avec le tracé en rouge, pour vérifier le calage)

Un rendu filaire d'architecte issu de la maquette 3D reste préférable quand il existe :
il suffit de remplacer le fichier et de retirer le projet de donnees/filaires.json.
"""
import sys, json
import cv2
import numpy as np

def vegetation(img):
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    h, s, v = [hsv[..., i].astype(int) for i in range(3)]
    veg = ((h >= 28) & (h <= 95) & (s >= 45) & (v >= 25)).astype(np.uint8)
    veg = cv2.morphologyEx(veg, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    veg = cv2.morphologyEx(veg, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    return cv2.dilate(veg, np.ones((7, 7), np.uint8))

def fusion(segs, tol_ang=1.2, tol_off=2.2, ecart=10):
    """Fusionne les segments colinéaires qui se suivent ou se chevauchent."""
    segs = [list(map(float, s)) for s in segs]
    change = True
    while change:
        change = False
        segs.sort(key=lambda s: np.degrees(np.arctan2(s[3]-s[1], s[2]-s[0])) % 180)
        out, used = [], [False]*len(segs)
        for i, a in enumerate(segs):
            if used[i]: continue
            used[i] = True
            x1, y1, x2, y2 = a
            for j in range(i+1, len(segs)):
                if used[j]: continue
                b = segs[j]
                ta = np.degrees(np.arctan2(y2-y1, x2-x1)) % 180
                tb = np.degrees(np.arctan2(b[3]-b[1], b[2]-b[0])) % 180
                d = abs(ta - tb); d = min(d, 180 - d)
                if d > tol_ang:
                    if tb - ta > tol_ang and ta > tol_ang and tb < 180 - tol_ang: break
                    continue
                L = np.hypot(x2-x1, y2-y1); ux, uy = (x2-x1)/L, (y2-y1)/L
                nx, ny = -uy, ux
                off = [abs((px-x1)*nx + (py-y1)*ny) for px, py in ((b[0], b[1]), (b[2], b[3]))]
                if max(off) > tol_off: continue
                t = [(px-x1)*ux + (py-y1)*uy for px, py in ((b[0], b[1]), (b[2], b[3]))]
                lo, hi = min(t), max(t)
                if lo > L + ecart or hi < -ecart: continue
                t0, t1 = min(0, lo), max(L, hi)
                # moyenne pondérée de la direction : on garde la ligne de a, plus longue en général
                x1, y1, x2, y2 = x1+ux*t0, y1+uy*t0, x1+ux*t1, y1+uy*t1
                used[j] = True; change = True
            out.append([x1, y1, x2, y2])
        segs = out
    return segs

def redresse(segs, tol=1.5):
    res = []
    for x1, y1, x2, y2 in segs:
        a = np.degrees(np.arctan2(y2-y1, x2-x1)) % 180
        if a < tol or a > 180 - tol:
            ym = (y1+y2)/2; res.append([x1, ym, x2, ym])
        elif abs(a - 90) < tol:
            xm = (x1+x2)/2; res.append([xm, y1, xm, y2])
        else:
            res.append([x1, y1, x2, y2])
    return res

def axe(s):
    a = np.degrees(np.arctan2(s[3]-s[1], s[2]-s[0])) % 180
    return 'h' if (a < 0.5 or a > 179.5) else ('v' if abs(a-90) < 0.5 else 'o')

def angles(segs, r=9):
    """Prolonge chaque extrémité H/V jusqu'à une ligne perpendiculaire proche (coins fermés)."""
    hs = [s for s in segs if axe(s) == 'h']; vs = [s for s in segs if axe(s) == 'v']
    out = []
    for s in segs:
        x1, y1, x2, y2 = s; k = axe(s)
        if k == 'h':
            if x1 > x2: x1, x2 = x2, x1
            y = y1
            for v in vs:
                vx = v[0]; vy0, vy1 = sorted((v[1], v[3]))
                if not (vy0 - r <= y <= vy1 + r): continue
                if 0 < x1 - vx <= r: x1 = vx
                if 0 < vx - x2 <= r: x2 = vx
            out.append([x1, y, x2, y])
        elif k == 'v':
            if y1 > y2: y1, y2 = y2, y1
            x = x1
            for h in hs:
                hy = h[1]; hx0, hx1 = sorted((h[0], h[2]))
                if not (hx0 - r <= x <= hx1 + r): continue
                if 0 < y1 - hy <= r: y1 = hy
                if 0 < hy - y2 <= r: y2 = hy
            out.append([x, y1, x, y2])
        else:
            out.append(s)
    return out

def grappes(segs, c_min, r=7):
    """Supprime les groupes de traits isolés dont la longueur totale est trop faible."""
    n = len(segs); parent = list(range(n))
    def f(i):
        while parent[i] != i: parent[i] = parent[parent[i]]; i = parent[i]
        return i
    def dist_seg(p, s):
        x1, y1, x2, y2 = s; px, py = p
        dx, dy = x2-x1, y2-y1; L2 = dx*dx+dy*dy or 1
        t = max(0, min(1, ((px-x1)*dx+(py-y1)*dy)/L2))
        return np.hypot(px-(x1+t*dx), py-(y1+t*dy))
    for i in range(n):
        a = segs[i]
        for j in range(i+1, n):
            b = segs[j]
            if min(dist_seg((a[0], a[1]), b), dist_seg((a[2], a[3]), b), dist_seg((b[0], b[1]), a), dist_seg((b[2], b[3]), a)) <= r:
                parent[f(i)] = f(j)
    tot = {}
    for i, s in enumerate(segs): tot[f(i)] = tot.get(f(i), 0) + np.hypot(s[2]-s[0], s[3]-s[1])
    return [s for i, s in enumerate(segs) if tot[f(i)] >= c_min]

def hachures(segs, H, W, court=0.06, pas_max=16, n_min=5):
    """Remplace les paquets de traits courts parallèles (bardage, lames) par une hachure régulière."""
    res, cand = [], []
    for s in segs:
        k = axe(s)
        L = np.hypot(s[2]-s[0], s[3]-s[1])
        if k == 'v' and L < court*H: cand.append(('v', s[0], min(s[1], s[3]), max(s[1], s[3])))
        elif k == 'h' and L < court*W: cand.append(('h', s[1], min(s[0], s[2]), max(s[0], s[2])))
        else: res.append(s)
    for k in ('v', 'h'):
        c = sorted([x for x in cand if x[0] == k], key=lambda t: t[1])
        groupes = []
        for t in c:
            for g in groupes:
                d = g[-1]
                ov = min(d[3], t[3]) - max(d[2], t[2])
                if 0 < t[1] - d[1] <= pas_max and ov > 0.4*min(d[3]-d[2], t[3]-t[2]):
                    g.append(t); break
            else:
                groupes.append([t])
        for g in groupes:
            if len(g) < n_min:
                continue  # traits courts isolés : supprimés
            pos = [t[1] for t in g]
            a0 = float(np.median([t[2] for t in g])); a1 = float(np.median([t[3] for t in g]))
            n = max(2, round((pos[-1]-pos[0]) / max(4, np.median(np.diff(pos)))) + 1)
            for p in np.linspace(pos[0], pos[-1], n):
                res.append([p, a0, p, a1] if k == 'v' else [a0, p, a1, p])
    return res

def _ang_err(s, vp):
    x1, y1, x2, y2 = s; mx, my = (x1+x2)/2, (y1+y2)/2
    a = np.arctan2(y2-y1, x2-x1); b = np.arctan2(vp[1]-my, vp[0]-mx)
    d = abs((a - b + np.pi/2) % np.pi - np.pi/2)
    return np.degrees(d)

def fuite(segs, tol=1.5, iters=3000, rng=np.random.default_rng(1)):
    """Estime un point de fuite par RANSAC parmi des segments obliques."""
    segs = [s for s in segs if np.hypot(s[2]-s[0], s[3]-s[1]) > 30]
    if len(segs) < 4: return None
    L = np.array([np.hypot(s[2]-s[0], s[3]-s[1]) for s in segs]); p = L / L.sum()
    best, bs = None, 0
    for _ in range(iters):
        i, j = rng.choice(len(segs), 2, replace=False, p=p)
        a = np.cross([segs[i][0], segs[i][1], 1], [segs[i][2], segs[i][3], 1])
        b = np.cross([segs[j][0], segs[j][1], 1], [segs[j][2], segs[j][3], 1])
        v = np.cross(a, b)
        if abs(v[2]) < 1e-9: continue
        vp = (v[0]/v[2], v[1]/v[2])
        sc = sum(L[k] for k, s in enumerate(segs) if _ang_err(s, vp) < tol)
        if sc > bs: bs, best = sc, vp
    return best

def perspective(segs, tol=2.5):
    obl = [s for s in segs if axe(s) == 'o']
    neg = [s for s in obl if (s[3]-s[1])*(s[2]-s[0]) < 0]
    pos = [s for s in obl if (s[3]-s[1])*(s[2]-s[0]) > 0]
    vps = [v for v in (fuite(neg), fuite(pos)) if v is not None]
    res = []
    for s in segs:
        if axe(s) != 'o': res.append(s); continue
        errs = [(_ang_err(s, v), v) for v in vps]
        if not errs: res.append(s); continue
        e, vp = min(errs)
        if e > tol: continue  # ligne parasite : ni verticale ni vers un point de fuite
        x1, y1, x2, y2 = s; mx, my = (x1+x2)/2, (y1+y2)/2
        L = np.hypot(x2-x1, y2-y1)/2; d = np.hypot(vp[0]-mx, vp[1]-my)
        ux, uy = (vp[0]-mx)/d, (vp[1]-my)/d
        res.append([mx-ux*L, my-uy*L, mx+ux*L, my+uy*L])
    return res

def detection(img, zone, sol=None, lmin=16, c_min=120, ortho=False, lmin_obl=40):
    """Couche automatique : segments détectés, redressés (points de fuite), fusionnés et nettoyés."""
    H, W = img.shape[:2]
    poly = np.array([[x*W/100, y*H/100] for x, y in zone], np.int32)
    roi = np.zeros((H, W), np.uint8); cv2.fillPoly(roi, [poly], 1); roi = cv2.dilate(roi, np.ones((25, 25), np.uint8))
    veg = vegetation(img)
    lsd = cv2.createLineSegmentDetector(cv2.LSD_REFINE_STD, 0.8, 0.6, 2.0, 22.5, 0, 0.7, 1024)
    ms = cv2.pyrMeanShiftFiltering(img, 8, 20)  # aplats de couleur : arêtes nettes, textures effacées
    gris = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8)).apply(cv2.cvtColor(ms, cv2.COLOR_BGR2GRAY))
    lab = cv2.cvtColor(ms, cv2.COLOR_BGR2LAB)
    canaux = [gris] + [cv2.normalize(lab[..., i], None, 0, 255, cv2.NORM_MINMAX) for i in (1, 2)]
    segs = []
    for c in canaux:
        r = lsd.detect(c)[0]
        if r is not None: segs.extend(r.reshape(-1, 4).tolist())
    garde = []
    for x1, y1, x2, y2 in segs:
        mx, my = int((x1+x2)/2), int((y1+y2)/2)
        if not (0 <= mx < W and 0 <= my < H) or not roi[my, mx]: continue
        # échantillonne le long du segment : rejet si majoritairement dans la végétation
        n = 8; pts = [(int(x1+(x2-x1)*k/n), int(y1+(y2-y1)*k/n)) for k in range(n+1)]
        pts = [(min(W-1, max(0, x)), min(H-1, max(0, y))) for x, y in pts]
        if sum(veg[y, x] for x, y in pts) > n*0.4: continue
        garde.append([x1, y1, x2, y2])
    garde = redresse(garde)
    if not ortho: garde = perspective(garde)
    garde = fusion(garde)
    garde = [s for s in garde if np.hypot(s[2]-s[0], s[3]-s[1]) >= (lmin if axe(s) != 'o' else lmin_obl)]
    if ortho: garde = [s for s in garde if axe(s) != 'o']
    garde = angles(garde)
    if ortho: garde = hachures(garde, H, W)
    garde = grappes(garde, c_min)
    garde = fusion(garde, tol_ang=0.3, tol_off=1.0, ecart=2)
    diag = np.hypot(W, H)
    S = 3
    toile = np.zeros((H*S, W*S), np.uint8)
    def trait(x1, y1, x2, y2, ep, val):
        cv2.line(toile, (int(round(x1*S*16)), int(round(y1*S*16))), (int(round(x2*S*16)), int(round(y2*S*16))), val, ep, cv2.LINE_AA, 4)
    for x1, y1, x2, y2 in sorted(garde, key=lambda s: np.hypot(s[2]-s[0], s[3]-s[1])):
        L = np.hypot(x2-x1, y2-y1)
        if L > 0.10*diag: trait(x1, y1, x2, y2, 5, 245)
        elif L > 0.035*diag: trait(x1, y1, x2, y2, 4, 225)
        else: trait(x1, y1, x2, y2, 3, 190)
    if sol is not None:
        y = sol*H/100
        trait(0, y, W, y, 4, 210)
        trait(0, y + 0.012*H, W, y + 0.012*H, 3, 120)
    return cv2.resize(toile, (W, H), interpolation=cv2.INTER_AREA)


POIDS = {3: (5, 250), 2: (4, 228), 1: (3, 175), 0: (2, 120)}  # épaisseur ×3, intensité

def gradients(img):
    ms = cv2.pyrMeanShiftFiltering(img, 6, 18)
    lab = cv2.cvtColor(ms, cv2.COLOR_BGR2LAB).astype(np.float32)
    gx = sum(np.abs(cv2.Sobel(lab[..., i], cv2.CV_32F, 1, 0, ksize=3)) * w for i, w in ((0, 1), (1, 1.5), (2, 1.5)))
    gy = sum(np.abs(cv2.Sobel(lab[..., i], cv2.CV_32F, 0, 1, ksize=3)) * w for i, w in ((0, 1), (1, 1.5), (2, 1.5)))
    return gx, gy

def caler(val, a, b, axe, gx, gy, W, H, marge):
    """Ajuste la coordonnée fixe d'une ligne H (axe='h') ou V vers l'arête la plus forte voisine."""
    if marge <= 0: return val
    if axe == 'h':
        a, b = sorted((int(a), int(b))); a, b = max(0, a), min(W, b)
        if b - a < 4: return val
        c = int(round(val)); best, bs = val, -1
        for y in range(max(1, c - marge), min(H - 1, c + marge) + 1):
            s = np.median(gy[y, a:b]) + 0.5 * gy[y, a:b].mean()
            if s > bs: bs, best = s, y
        return float(best)
    a, b = sorted((int(a), int(b))); a, b = max(0, a), min(H, b)
    if b - a < 4: return val
    c = int(round(val)); best, bs = val, -1
    for x in range(max(1, c - marge), min(W - 1, c + marge) + 1):
        s = np.median(gx[a:b, x]) + 0.5 * gx[a:b, x].mean()
        if s > bs: bs, best = s, x
    return float(best)

def construire(spec, W, H, gx, gy):
    px = lambda v: v * W / 100; py = lambda v: v * H / 100
    mh = int(spec.get('marge', 0.6) * H / 100); mv = int(spec.get('marge', 0.6) * W / 100)
    traits = []
    def ligne(x1, y1, x2, y2, w, cal=True):
        X1, Y1, X2, Y2 = px(x1), py(y1), px(x2), py(y2)
        if cal and abs(Y1 - Y2) < 1e-6: Y1 = Y2 = caler(Y1, X1, X2, 'h', gx, gy, W, H, mh)
        elif cal and abs(X1 - X2) < 1e-6: X1 = X2 = caler(X1, Y1, Y2, 'v', gx, gy, W, H, mv)
        traits.append((X1, Y1, X2, Y2, w))
    for e in spec['traits']:
        t = e[0]
        if t == 'l': ligne(*e[1:5], e[5] if len(e) > 5 else 2)
        elif t == 'r':
            x0, y0, x1, y1 = e[1:5]; w = e[5] if len(e) > 5 else 2
            # calage des 4 côtés, puis tracé fermé
            X0 = caler(px(x0), py(y0), py(y1), 'v', gx, gy, W, H, mv); X1 = caler(px(x1), py(y0), py(y1), 'v', gx, gy, W, H, mv)
            Y0 = caler(py(y0), px(x0), px(x1), 'h', gx, gy, W, H, mh); Y1 = caler(py(y1), px(x0), px(x1), 'h', gx, gy, W, H, mh)
            for s in ((X0, Y0, X1, Y0), (X1, Y0, X1, Y1), (X1, Y1, X0, Y1), (X0, Y1, X0, Y0)): traits.append((*s, w))
        elif t == 'hh' or t == 'hv':  # hachure régulière dans un rectangle
            x0, y0, x1, y1, n = e[1:6]; w = e[6] if len(e) > 6 else 0
            for k in range(1, n + 1):
                f = k / (n + 1)
                if t == 'hh': y = y0 + (y1 - y0) * f; traits.append((px(x0), py(y), px(x1), py(y), w))
                else: x = x0 + (x1 - x0) * f; traits.append((px(x), py(y0), px(x), py(y1), w))
        elif t == 'v':  # vitrage : rectangle + reflets diagonaux (convention de dessin)
            x0, y0, x1, y1 = e[1:5]; w = e[5] if len(e) > 5 else 2
            X0 = caler(px(x0), py(y0), py(y1), 'v', gx, gy, W, H, mv); X1 = caler(px(x1), py(y0), py(y1), 'v', gx, gy, W, H, mv)
            Y0 = caler(py(y0), px(x0), px(x1), 'h', gx, gy, W, H, mh); Y1 = caler(py(y1), px(x0), px(x1), 'h', gx, gy, W, H, mh)
            for s in ((X0, Y0, X1, Y0), (X1, Y0, X1, Y1), (X1, Y1, X0, Y1), (X0, Y1, X0, Y0)): traits.append((*s, w))
            lw, lh = X1 - X0, Y1 - Y0; m = min(lw, lh)
            cx, cy = X0 + lw * 0.62, Y0 + lh * 0.38
            for k, (d, f) in enumerate(((0, 0.42), (m * 0.13, 0.26))):
                L = m * f
                traits.append((cx + d - L / 2, cy + L / 2, cx + d + L / 2, cy - L / 2, 0))
        elif t == 'p':  # polyligne libre (perspective), sans calage
            pts = e[1]; w = e[2] if len(e) > 2 else 2
            for (a, b), (c, d) in zip(pts, pts[1:]): traits.append((px(a), py(b), px(c), py(d), w))
    return traits

def rendre(traits, W, H, S=3):
    toile = np.zeros((H * S, W * S), np.uint8)
    for x1, y1, x2, y2, w in sorted(traits, key=lambda t: t[4]):
        ep, val = POIDS[w]
        cv2.line(toile, (int(round(x1 * S * 16)), int(round(y1 * S * 16))), (int(round(x2 * S * 16)), int(round(y2 * S * 16))), val, ep, cv2.LINE_AA, 4)
    return cv2.resize(toile, (W, H), interpolation=cv2.INTER_AREA)

def generer(nom, spec, controle=None):
    img = cv2.imread(spec['photo'])
    if img is None:
        raise SystemExit(f"{nom} : photo introuvable ({spec['photo']})")
    H, W = img.shape[:2]
    rendu = np.zeros((H, W), np.uint8)
    if 'detection' in spec:
        d = spec['detection']
        auto = detection(img, d['zone'], d.get('sol'), lmin=d.get('lmin', 16), c_min=d.get('c_min', 120),
                         ortho=d.get('ortho', False), lmin_obl=d.get('lmin_obl', 40))
        rendu = (auto.astype(np.float32) * spec.get('force_detection', 1.0)).astype(np.uint8)
    if 'traits' in spec:
        gx, gy = gradients(img)
        rendu = np.maximum(rendu, rendre(construire(spec, W, H, gx, gy), W, H))
    cv2.imwrite(spec['sortie'], rendu, [cv2.IMWRITE_JPEG_QUALITY, 86, cv2.IMWRITE_JPEG_OPTIMIZE, 1, cv2.IMWRITE_JPEG_PROGRESSIVE, 1])
    if controle:
        o = img.copy(); o[rendu > 60] = (60, 60, 255)
        cv2.imwrite(controle, o)
    print(f"{nom} -> {spec['sortie']} ({W}x{H})")


if __name__ == '__main__':
    args = sys.argv[1:]
    controle = None
    if '--controle' in args:
        i = args.index('--controle'); controle = args[i + 1]; del args[i:i + 2]
    projets = {k: v for k, v in json.load(open('donnees/filaires.json', encoding='utf-8')).items() if not k.startswith('_')}
    inconnus = [a for a in args if a not in projets]
    if inconnus:
        raise SystemExit(f"Inconnu(s) : {', '.join(inconnus)}. Disponibles : {', '.join(projets)}")
    for nom, spec in projets.items():
        if not args or nom in args:
            generer(nom, spec, controle)
