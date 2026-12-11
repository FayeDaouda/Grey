/* GREY CONCRETE — Ouverture de la page Contact : heure de Dakar en direct et
   état du cabinet (ouvert, fermé, sur rendez-vous).
   Dakar vit à l'heure GMT toute l'année (pas d'heure d'été) ; le fuseau
   Africa/Dakar est tout de même demandé au navigateur.
   Horaires : lundi — vendredi 9 h — 18 h, samedi sur rendez-vous.
   TODO : horaires à confirmer avec le cabinet (voir aussi le bloc Horaires). */

import { t } from './i18n.js';

const OUVERTURE = 9;
const FERMETURE = 18;

// 0 = dimanche … 6 = samedi, à l'heure de Dakar
const JOURS = { dimanche: 0, lundi: 1, mardi: 2, mercredi: 3, jeudi: 4, vendredi: 5, samedi: 6 };

const format = new Intl.DateTimeFormat('fr-FR', {
  timeZone: 'Africa/Dakar',
  weekday: 'long',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

function maintenantADakar() {
  const parts = Object.fromEntries(format.formatToParts(new Date()).map((p) => [p.type, p.value]));
  return {
    jour: JOURS[parts.weekday] ?? new Date().getUTCDay(),
    h: Number(parts.hour),
    m: Number(parts.minute),
    hh: parts.hour,
    mm: parts.minute,
  };
}

function statut({ jour, h }) {
  const semaine = jour >= 1 && jour <= 5;
  if (semaine && h >= OUVERTURE && h < FERMETURE) {
    return { ouvert: true, texte: t('Le cabinet est ouvert', 'The studio is open') };
  }
  if (jour === 6) return { ouvert: false, texte: t('Samedi · sur rendez-vous', 'Saturday · by appointment') };
  if (semaine && h < OUVERTURE) return { ouvert: false, texte: t(`Fermé · ouverture à ${OUVERTURE} h`, `Closed · opens at ${OUVERTURE} am`) };
  // Le soir en semaine : demain, sauf le vendredi (et le dimanche) : lundi
  const demain = semaine && jour !== 5;
  return {
    ouvert: false,
    texte: t(`Fermé · réouverture ${demain ? 'demain' : 'lundi'} à ${OUVERTURE} h`, `Closed · reopens ${demain ? 'tomorrow' : 'Monday'} at ${OUVERTURE} am`),
  };
}

export function initHorlogeContact() {
  const carte = document.querySelector('[data-horloge]');
  if (!carte) return;
  const label = carte.querySelector('[data-horloge-label]');
  const heure = carte.querySelector('[data-horloge-heure]');
  const etat = carte.querySelector('[data-horloge-statut]');
  if (!heure || !etat) return;

  // Structure posée une fois : seules les valeurs changent ensuite
  if (label) label.textContent = t('Il est, à Dakar', 'Time in Dakar');
  heure.textContent = '';
  const temps = document.createElement('time');
  const hh = document.createElement('span');
  const sep = document.createElement('span');
  const mm = document.createElement('span');
  sep.className = 'ct-hero__sep';
  sep.setAttribute('aria-hidden', 'true');
  sep.textContent = ':';
  temps.append(hh, sep, mm);
  const zone = document.createElement('span');
  zone.className = 'ct-hero__zone';
  zone.textContent = 'GMT';
  heure.append(temps, zone);

  const rafraichir = () => {
    const t = maintenantADakar();
    hh.textContent = t.hh;
    mm.textContent = t.mm;
    temps.dateTime = `${t.hh}:${t.mm}`;
    const s = statut(t);
    etat.textContent = s.texte;
    carte.classList.toggle('is-ouvert', s.ouvert);
  };

  rafraichir();
  // Calé sur le changement de minute, puis toutes les minutes
  const reste = 60000 - (Date.now() % 60000);
  setTimeout(() => {
    rafraichir();
    setInterval(rafraichir, 60000);
  }, reste + 50);

  // Retour sur un onglet resté en arrière-plan : remise à l'heure immédiate
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) rafraichir();
  });
}
