#!/usr/bin/env python3
"""
Construit la version en ligne du site dans dist/ — prête à déposer chez
n'importe quel hébergeur statique.

    python3 tools/construire.py                        # contrôle + dist/
    python3 tools/construire.py --domaine https://greyconcrete.group
    python3 tools/construire.py --brouillon            # tolère les « À COMPLÉTER »

Ce que fait le script (aucune dépendance, Python 3.9+) :
  1. Refuse de publier s'il reste des informations « À COMPLÉTER » dans les
     pages (sauf --brouillon) et signale les TODO et coordonnées factices.
  2. Copie uniquement les fichiers du site (index.html, pages/, assets/) :
     rien de sources/, tools/, documents internes, .DS_Store…
  3. Retire les commentaires HTML (notes internes, TODO) des pages publiées.
  4. Calcule l'empreinte (sha256) des scripts et styles en ligne et en déduit
     la politique de sécurité du contenu (CSP), posée :
       - en balise <meta> dans chaque page (marche partout, GitHub Pages compris) ;
       - en en-têtes HTTP complets dans dist/_headers (Netlify, Cloudflare Pages)
         et dist/.htaccess (hébergements Apache : OVH, Hostinger, o2switch…).
  5. Regroupe les feuilles de style en un seul main.css sans commentaires
     (au lieu de 6 @import téléchargés en cascade).
  6. Avec --domaine : URL canoniques, og:image absolues, robots.txt, sitemap.xml.
  7. Vérifie que chaque lien et chaque ressource locale existe dans dist/.

  Avant tout, vérifie que nav, footer et <head> communs sont à jour dans
  toutes les pages (tools/assembler.py).
"""

import argparse
import base64
import hashlib
import json
import re
import shutil
import sys
from datetime import date
from pathlib import Path
from urllib.parse import unquote, urlsplit

RACINE = Path(__file__).resolve().parent.parent
DIST = RACINE / 'dist'
A_COPIER = ['index.html', 'pages', 'assets', 'en']
IGNORES = {'.DS_Store', 'readme.html', 'Thumbs.db'}

# Signalés sans bloquer : à régler avant la mise en ligne définitive
SUSPECTS = {
    'TODO': 'note TODO laissée dans le code',
    '770000000': 'numéro de téléphone factice (+221 77 000 00 00)',
    'URL_LINKEDIN': 'lien LinkedIn non renseigné',
}

ENTETES_FIXES = {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'X-Frame-Options': 'DENY',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
}

rouge = lambda t: f'\033[31m{t}\033[0m'
jaune = lambda t: f'\033[33m{t}\033[0m'
vert = lambda t: f'\033[32m{t}\033[0m'


def empreinte(texte):
    return "'sha256-" + base64.b64encode(hashlib.sha256(texte.encode()).digest()).decode() + "'"


def csp(scripts, styles, entete_http):
    directives = [
        "default-src 'self'",
        "script-src 'self' " + ' '.join(sorted(scripts)),
        "style-src 'self' " + ' '.join(sorted(styles)),
        # attributs style="" : variables des tracés du préchargeur, cadrages
        "style-src-attr 'unsafe-inline'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "media-src 'self'",
        "object-src 'none'",
        "frame-src 'none'",
        "base-uri 'self'",
        "form-action 'self' mailto:",
        "upgrade-insecure-requests",
    ]
    if entete_http:  # ignorée par le navigateur en <meta>
        directives.append("frame-ancestors 'none'")
    return '; '.join(d.strip() for d in directives)


def controler_statuts():
    """Projets sans statut (étiquette masquée). Les statuts inconnus, eux,
    sont refusés dès l'assemblage (tools/projets.py)."""
    projets = json.loads((RACINE / 'donnees/projets.json').read_text(encoding='utf-8'))['projets']
    sans = [p['slug'] for p in projets if p.get('statut') is None]
    if sans:
        print(jaune(f'  ! statut de projet non renseigné (étiquette masquée) : {len(sans)} projet(s) sur {len(projets)}  [donnees/projets.json]'))
    return int(bool(sans))


def controler_contenu(pages, brouillon):
    erreurs = []
    alertes = {motif: [0, 0] for motif in SUSPECTS}  # occurrences, pages
    for p in pages:
        texte = p.read_text(encoding='utf-8')
        rel = p.relative_to(RACINE)
        for m in re.finditer(r'(?:À COMPLÉTER|TO BE COMPLETED) — ([^<]+)', texte):
            erreurs.append(f'{rel} : {m.group(1).strip()}')
        for motif in SUSPECTS:
            n = texte.count(motif)
            if n:
                alertes[motif][0] += n
                alertes[motif][1] += 1
    alertes = {m: v for m, v in alertes.items() if v[0]}
    for motif, (n, nb_pages) in alertes.items():
        print(jaune(f'  ! {SUSPECTS[motif]} : {n}× dans {nb_pages} page(s)  [grep -rn "{motif}" index.html pages]'))
    nb_statuts = controler_statuts()
    if erreurs:
        print((jaune if brouillon else rouge)(f'\n  {len(erreurs)} information(s) à compléter :'))
        for e in erreurs:
            print('    – ' + e)
        if not brouillon:
            print(rouge('\nPublication refusée. Complétez ces champs, ou relancez avec --brouillon pour une préversion.'))
            sys.exit(1)
    return len(alertes) + nb_statuts


def copier():
    if DIST.exists():
        shutil.rmtree(DIST)
    DIST.mkdir()
    for nom in A_COPIER:
        src = RACINE / nom
        if src.is_dir():
            shutil.copytree(src, DIST / nom, ignore=shutil.ignore_patterns(*IGNORES))
        else:
            shutil.copy2(src, DIST / nom)
    # /favicon.ico à la racine : demandé d'office par certains navigateurs et robots
    shutil.copy2(RACINE / 'assets/images/identite/favicon/favicon.ico', DIST / 'favicon.ico')


def sans_commentaires_css(texte):
    # Les chaînes ('…' ou "…") sont préservées : un « /* » à l'intérieur n'est pas un commentaire
    texte = re.sub(r'("(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\')|/\*.*?\*/',
                   lambda m: m.group(1) or '', texte, flags=re.S)
    return re.sub(r'\n\s*\n+', '\n', texte).strip() + '\n'


def regrouper_css():
    dossier = DIST / 'assets' / 'css'
    principal = dossier / 'main.css'
    texte = principal.read_text(encoding='utf-8')
    avant = sum(f.stat().st_size for f in dossier.glob('*.css'))

    def inclure(m):
        f = dossier / m.group(1)
        contenu = f.read_text(encoding='utf-8')
        if '@import' in sans_commentaires_css(contenu):
            raise SystemExit(f'{f.name} contient un @import imbriqué : non géré')
        f.unlink()
        return contenu

    texte = re.sub(r"@import url\('([^']+)'\);\n?", inclure, texte)
    principal.write_text(sans_commentaires_css(texte), encoding='utf-8')
    restants = [f.name for f in dossier.glob('*.css') if f.name != 'main.css']
    if restants:
        print(jaune(f'  ! feuilles non importées par main.css : {", ".join(restants)}'))
    print(f'  {avant / 1024:.0f} Ko en {len(restants) + 7} fichiers → {principal.stat().st_size / 1024:.0f} Ko en 1 fichier')


def verifier_liens(fichiers_html, fichiers_css):
    manquants = []

    def tester(origine, url):
        if not url or url.startswith(('#', 'mailto:', 'tel:', 'data:', 'javascript:')):
            return
        if urlsplit(url).scheme:
            return
        chemin = unquote(urlsplit(url).path)
        if not chemin:
            return
        cible = (DIST / chemin.lstrip('/')) if chemin.startswith('/') else (origine.parent / chemin)
        if not cible.resolve().exists():
            manquants.append(f'{origine.relative_to(DIST)} → {url}')

    for f in fichiers_html:
        texte = f.read_text(encoding='utf-8')
        for url in re.findall(r'(?:href|src)="([^"]+)"', texte):
            tester(f, url)
        for srcset in re.findall(r'srcset="([^"]+)"', texte):
            for morceau in srcset.split(','):
                tester(f, morceau.strip().split(' ')[0])
    for f in fichiers_css:
        for url in re.findall(r'url\([\'"]?([^\'")]+)[\'"]?\)', f.read_text(encoding='utf-8')):
            tester(f, url)
    return manquants


def main():
    ap = argparse.ArgumentParser(description='Construit dist/ pour la mise en ligne.')
    ap.add_argument('--domaine', help='URL publique du site, ex. https://greyconcrete.group')
    ap.add_argument('--brouillon', action='store_true', help='tolère les champs « À COMPLÉTER » (préversion)')
    args = ap.parse_args()
    domaine = args.domaine.rstrip('/') if args.domaine else None

    print('0. Blocs communs (partials/)', flush=True)
    import subprocess
    if subprocess.run([sys.executable, str(RACINE / 'tools' / 'assembler.py'), '--verifier']).returncode:
        print(rouge('Publication refusée : lancez d\'abord python3 tools/assembler.py'))
        sys.exit(1)

    print('1. Contrôle du contenu')
    sources = [RACINE / 'index.html', *sorted((RACINE / 'pages').rglob('*.html')),
               *sorted((RACINE / 'en').rglob('*.html'))]
    nb_alertes = controler_contenu(sources, args.brouillon)

    print('2. Copie des fichiers du site')
    copier()

    print('3. Pages : commentaires retirés, CSP, métadonnées')
    pages = [DIST / 'index.html', *sorted((DIST / 'pages').rglob('*.html')),
             *sorted((DIST / 'en').rglob('*.html'))]
    scripts, styles = set(), set()
    for p in pages:
        texte = p.read_text(encoding='utf-8')
        texte = re.sub(r'^[ \t]*<!--.*?-->[ \t]*\n', '', texte, flags=re.S | re.M)  # commentaire seul sur sa ligne
        texte = re.sub(r'<!--.*?-->', '', texte, flags=re.S)                           # commentaire en fin de ligne
        texte = re.sub(r'\n[ \t]*\n(?:[ \t]*\n)+', '\n\n', texte)
        for contenu in re.findall(r'<script>(.*?)</script>', texte, flags=re.S):
            scripts.add(empreinte(contenu))
        for contenu in re.findall(r'<style>(.*?)</style>', texte, flags=re.S):
            styles.add(empreinte(contenu))
        p.write_text(texte, encoding='utf-8')

    meta_csp = csp(scripts, styles, entete_http=False)
    for p in pages:
        texte = p.read_text(encoding='utf-8')
        url_page = p.relative_to(DIST).as_posix()
        ajout = f'\n  <meta http-equiv="Content-Security-Policy" content="{meta_csp}">'
        ajout += '\n  <meta name="referrer" content="strict-origin-when-cross-origin">'
        if domaine:
            canon = f'{domaine}/{url_page.removesuffix("index.html")}'
            ajout += f'\n  <link rel="canonical" href="{canon}">'
            if 'og:url' not in texte:
                ajout += f'\n  <meta property="og:url" content="{canon}">'

            def absolue(m):
                chemin = (p.parent / m.group(2)).resolve().relative_to(DIST.resolve()).as_posix()
                return f'{m.group(1)}{domaine}/{chemin}"'
            texte = re.sub(r'(<meta (?:property|name)="(?:og|twitter):image" content=")(?!https?:)([^"]+)"', absolue, texte)

            # Versions linguistiques (hreflang) : URL absolues, accueil sans index.html
            def alternative(m):
                chemin = (p.parent / m.group(2)).resolve().relative_to(DIST.resolve()).as_posix()
                return f'{m.group(1)}{domaine}/{chemin.removesuffix("index.html")}"'
            texte = re.sub(r'(<link rel="alternate" hreflang="[^"]+" href=")(?!https?:)([^"]+)"', alternative, texte)
        texte = texte.replace('<meta charset="UTF-8">', '<meta charset="UTF-8">' + ajout, 1)
        p.write_text(texte, encoding='utf-8')

    print('4. En-têtes HTTP (_headers, .htaccess)')
    http_csp = csp(scripts, styles, entete_http=True)
    entetes = {'Content-Security-Policy': http_csp, **ENTETES_FIXES}
    longue = 'public, max-age=2592000'  # 30 jours : images, polices
    courte = 'no-cache'                 # HTML, CSS, JS : revalidés à chaque visite (noms non versionnés)

    (DIST / '_headers').write_text(
        '# Netlify / Cloudflare Pages — généré par tools/construire.py, ne pas modifier à la main\n'
        '/*\n' + ''.join(f'  {k}: {v}\n' for k, v in entetes.items()) +
        f'\n/assets/images/*\n  Cache-Control: {longue}\n'
        f'\n/assets/fonts/*\n  Cache-Control: {longue}\n'
        f'\n/assets/css/*\n  Cache-Control: {courte}\n'
        f'\n/assets/js/*\n  Cache-Control: {courte}\n',
        encoding='utf-8')

    (DIST / '.htaccess').write_text(
        '# Apache (OVH, Hostinger, o2switch…) — généré par tools/construire.py, ne pas modifier à la main\n'
        'Options -Indexes\n'
        'AddType font/woff2 .woff2\n'
        'AddDefaultCharset utf-8\n\n'
        '<IfModule mod_rewrite.c>\n'
        '  RewriteEngine On\n'
        '  RewriteCond %{HTTPS} !=on\n'
        '  RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]\n'
        '</IfModule>\n\n'
        '<IfModule mod_headers.c>\n' +
        ''.join(f'  Header always set {k} "{v}"\n' for k, v in entetes.items()) +
        '  <FilesMatch "\\.(jpe?g|png|webp|avif|svg|woff2|otf|ttf)$">\n'
        f'    Header set Cache-Control "{longue}"\n'
        '  </FilesMatch>\n'
        '  <FilesMatch "\\.(html|css|js)$">\n'
        f'    Header set Cache-Control "{courte}"\n'
        '  </FilesMatch>\n'
        '</IfModule>\n\n'
        '<IfModule mod_deflate.c>\n'
        '  AddOutputFilterByType DEFLATE text/html text/css text/javascript application/javascript image/svg+xml\n'
        '</IfModule>\n',
        encoding='utf-8')

    print('5. Feuilles de style regroupées')
    regrouper_css()

    if domaine:
        print('6. robots.txt et sitemap.xml')
        (DIST / 'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {domaine}/sitemap.xml\n', encoding='utf-8')
        jour = date.today().isoformat()
        urls = ''.join(
            f'  <url><loc>{domaine}/{p.relative_to(DIST).as_posix().removesuffix("index.html")}</loc><lastmod>{jour}</lastmod></url>\n'
            for p in pages)
        (DIST / 'sitemap.xml').write_text(
            '<?xml version="1.0" encoding="UTF-8"?>\n'
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + '</urlset>\n',
            encoding='utf-8')
    else:
        print(jaune('6. Sans --domaine : pas de sitemap, de robots.txt ni d\'URL canoniques'))

    print('7. Vérification des liens')
    manquants = verifier_liens(pages, sorted((DIST / 'assets').rglob('*.css')))
    if manquants:
        print(rouge(f'  {len(manquants)} lien(s) cassé(s) :'))
        for m in manquants:
            print('    – ' + m)
        sys.exit(1)

    taille = sum(f.stat().st_size for f in DIST.rglob('*') if f.is_file())
    nb = sum(1 for f in DIST.rglob('*') if f.is_file())
    print(vert(f'\n✓ dist/ prêt : {len(pages)} pages, {nb} fichiers, {taille / 1e6:.1f} Mo'))
    if nb_alertes:
        print(jaune(f'  {nb_alertes} point(s) à surveiller ci-dessus avant la mise en ligne définitive.'))


if __name__ == '__main__':
    main()
