"""Génère la perspective 2 points du préloader Grey Concrete (version 1).
Chaque trait = un <path pathLength="1"> avec son délai (--d) et sa durée (--dur),
ordonnés comme un dessin à la main : sol → volumes → détails → hachures."""

VPL = (-430, 330)   # point de fuite gauche
VPR = (1780, 330)   # point de fuite droit

def lerp(a, b, t):
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)

paths = []

def line(p1, p2, d, dur=0.5):
    paths.append((f"M{p1[0]:.1f},{p1[1]:.1f} L{p2[0]:.1f},{p2[1]:.1f}", d, dur))

def poly(pts, d, dur=0.7):
    s = f"M{pts[0][0]:.1f},{pts[0][1]:.1f} " + " ".join(f"L{p[0]:.1f},{p[1]:.1f}" for p in pts[1:])
    paths.append((s, d, dur))

# ---------- 1. Sol & horizon (0.0 → 0.6) ----------
line((0, 330), (150, 330), 0.00, 0.45)
line((955, 352), (1000, 352), 0.10, 0.30)
line((140, 432), (1000, 379), 0.15, 0.65)
line((55, 472), (1000, 396), 0.28, 0.65)

# ---------- 2. Volume principal (0.6 → 1.6) ----------
A_T, A_B = (560, 115), (560, 405)
tL, tRu, tRl = 0.28, 0.34, 0.24
L_T, L_B = lerp(A_T, VPL, tL), lerp(A_B, VPL, tL)
U_T, U_B = (560, 115), (560, 225)
RU_T, RU_B = lerp(U_T, VPR, tRu), lerp(U_B, VPR, tRu)
LO_T, LO_B = (560, 225), (560, 405)
RL_T, RL_B = lerp(LO_T, VPR, tRl), lerp(LO_B, VPR, tRl)

line(A_T, A_B, 0.60, 0.55)
line(A_T, L_T, 0.78)
line(A_B, L_B, 0.90)
line(L_T, L_B, 1.02, 0.45)
line(U_T, RU_T, 1.10)
line(RU_T, RU_B, 1.22, 0.4)
line(U_B, RU_B, 1.30)
line(LO_T, RL_T, 1.42)
line(RL_T, RL_B, 1.50, 0.4)
line(LO_B, RL_B, 1.56)

# ---------- 3. Tour gauche + auvent (1.5 → 2.3) ----------
B_T, B_B = (270, 75), (270, 355)
bL, bR = 0.35, 0.10
BL_T, BL_B = lerp(B_T, VPL, bL), lerp(B_B, VPL, bL)
BR_T, BR_B = lerp(B_T, VPR, bR), lerp(B_B, VPR, bR)
line(B_T, B_B, 1.55, 0.5)
line(B_T, BL_T, 1.70)
line(B_B, BL_B, 1.80)
line(BL_T, BL_B, 1.90, 0.4)
line(B_T, BR_T, 1.98)
line(BR_T, BR_B, 2.06, 0.4)
line(B_B, BR_B, 2.14)
line((288, 75), (288, 44), 2.20, 0.3)
line((288, 44), (312, 40), 2.26, 0.25)
line((312, 40), (312, 75), 2.30, 0.3)
C_T, C_B = (150, 295), (150, 365)
cL, cR = 0.20, 0.062
CL_T, CL_B = lerp(C_T, VPL, cL), lerp(C_B, VPL, cL)
CR_T, CR_B = lerp(C_T, VPR, cR), lerp(C_B, VPR, cR)
poly([CL_T, C_T, CR_T], 2.10, 0.55)
poly([CL_B, C_B, CR_B], 2.20, 0.55)
line(C_T, C_B, 2.30, 0.3)
line(CL_T, CL_B, 2.36, 0.3)
line(CR_T, CR_B, 2.42, 0.3)

# ---------- 4. Bardages & vitrages (2.3 → 3.2) ----------
for i in range(13):
    u = 0.07 + i * 0.072
    line(lerp(A_T, L_T, u), lerp(A_B, L_B, u), 2.35 + i * 0.035, 0.35)
for i in range(7):
    v = 0.16 + i * 0.105
    line(lerp(U_T, U_B, v), lerp(RU_T, RU_B, v), 2.55 + i * 0.05, 0.4)
line(lerp(LO_T, LO_B, 0.14), lerp(RL_T, RL_B, 0.14), 2.90, 0.4)
for i in range(9):
    u = 0.09 + i * 0.10
    p_top = lerp(lerp(LO_T, LO_B, 0.14), lerp(RL_T, RL_B, 0.14), u)
    p_bot = lerp(LO_B, RL_B, u)
    line(p_top, p_bot, 2.95 + i * 0.03, 0.3)
for i in range(8):
    u = 0.10 + i * 0.11
    line(lerp(B_T, BL_T, u), lerp(B_B, BL_B, u), 3.00 + i * 0.03, 0.3)

# ---------- 5. Marquage au sol (3.1 → 3.5) ----------
for i in range(7):
    x = 200 + i * 78
    t1 = (x - 140) / (VPR[0] - 140)
    p1 = lerp((140, 432), VPR, t1)
    p2 = lerp(p1, VPL, 0.075)
    line(p1, p2, 3.10 + i * 0.05, 0.3)

tags = []
for d_attr, delay, dur in paths:
    tags.append(f'      <path d="{d_attr}" pathLength="1" style="--d:{delay:.2f}s;--dur:{dur:.2f}s"/>')
svg = ('<svg class="preloader__building" viewBox="0 20 1000 480" aria-hidden="true">\n'
       + "\n".join(tags) + "\n    </svg>")
open('building.svg.html', 'w').write(svg)
print(f"{len(paths)} traits, fin du tracé à {max(d + dur for _, d, dur in paths):.2f}s")
