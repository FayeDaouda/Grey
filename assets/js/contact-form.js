/* GREY CONCRETE — Formulaire de cadrage (page Contact).
   Site statique : l'envoi se fait pour l'instant en mailto: (le client
   email du visiteur s'ouvre avec le récapitulatif pré-rempli).
   TODO au moment de la mise en ligne : remplacer buildMailto() par un
   POST vers un service de formulaire (Formspree, Basin…) — voir plus bas. */

import { t } from './i18n.js';

const DESTINATAIRE = 'contact@greyconcrete.group'; // adresse officielle (calendrier éditorial Grey Concrete Group)

function fieldValue(form, name) {
  const el = form.elements[name];
  if (!el) return '';
  // RadioNodeList (puces type/budget) comme input simple : .value suffit
  return (el.value ?? '').trim();
}

function buildMailto(form) {
  const nom = fieldValue(form, 'nom');
  const type = fieldValue(form, 'type') || t('Non précisé', 'Not specified');
  const lignes = [
    `${t('Nom', 'Name')} : ${nom}`,
    `Email : ${fieldValue(form, 'email')}`,
    `${t('Téléphone', 'Phone')} : ${fieldValue(form, 'telephone') || '—'}`,
    `${t('Type de projet', 'Project type')} : ${type}`,
    `${t('Localisation', 'Location')} : ${fieldValue(form, 'localisation') || '—'}`,
    `${t('Budget indicatif', 'Indicative budget')} : ${fieldValue(form, 'budget') || '—'}`,
    '',
    t('Projet :', 'Project:'),
    fieldValue(form, 'message'),
  ];
  const sujet = `${t('Demande de cadrage', 'Project enquiry')} — ${type} — ${nom}`;
  return `mailto:${DESTINATAIRE}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(lignes.join('\n'))}`;
}

/* Messages d'erreur, champ par champ. Chaque règle renvoie un message, ou ''
   si la valeur convient. */
const REGLES = {
  nom: (v) => (v.length < 2 ? t('Indiquez votre nom.', 'Please enter your name.') : ''),
  email: (v) => {
    if (!v) return t('Indiquez votre adresse email, pour que nous puissions vous répondre.', 'Please enter your email address so we can reply.');
    // Le navigateur accepte « a@b » : on exige un domaine avec extension
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
      ? ''
      : t('Cette adresse semble incomplète (ex. nom@domaine.com).', 'This address looks incomplete (e.g. name@domain.com).');
  },
  telephone: (v) => {
    if (!v) return '';
    const chiffres = v.replace(/\D/g, '');
    if (/[^\d\s+().-]/.test(v) || chiffres.length < 8 || chiffres.length > 15) {
      return t('Ce numéro semble incomplet (ex. +221 77 123 45 67).', 'This number looks incomplete (e.g. +221 77 123 45 67).');
    }
    return '';
  },
  message: (v) => (v.length < 10 ? t('Décrivez votre projet en quelques mots.', 'Please describe your project in a few words.') : ''),
};

export function initContactForm() {
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;

  const status = form.querySelector('.cform__status');
  const champs = Object.keys(REGLES)
    .map((name) => form.elements[name])
    .filter(Boolean);

  // Zone de message sous chaque champ, reliée par aria-describedby
  champs.forEach((el) => {
    const err = document.createElement('p');
    err.className = 'cform__error';
    err.id = `${el.id}-erreur`;
    err.hidden = true;
    el.closest('.cform__field').appendChild(err);
    el.setAttribute('aria-describedby', err.id);
  });

  const verifier = (el) => {
    const message = REGLES[el.name](el.value.trim());
    const field = el.closest('.cform__field');
    const err = field.querySelector('.cform__error');
    field.classList.toggle('is-invalid', Boolean(message));
    if (message) el.setAttribute('aria-invalid', 'true');
    else el.removeAttribute('aria-invalid');
    err.textContent = message;
    err.hidden = !message;
    return !message;
  };

  // Le bilan sous le bouton suit les corrections : il se met à jour, puis
  // disparaît quand tout est en ordre
  const majBilan = () => {
    if (!status.classList.contains('is-error')) return;
    const restants = form.querySelectorAll('.cform__field.is-invalid').length;
    if (!restants) {
      status.textContent = '';
      status.classList.remove('is-error');
    } else {
      status.textContent = restants === 1
        ? t('Un champ est à corriger.', 'One field needs correcting.')
        : t(`${restants} champs sont à corriger.`, `${restants} fields need correcting.`);
    }
  };

  champs.forEach((el) => {
    // Vérification à la sortie du champ, une fois qu'il a été rempli ou visité
    el.addEventListener('blur', () => {
      if (el.value.trim() || el.dataset.visite) verifier(el);
      el.dataset.visite = '1';
      majBilan();
    });
    // Une erreur affichée disparaît dès que la saisie devient correcte
    el.addEventListener('input', () => {
      if (el.closest('.cform__field').classList.contains('is-invalid')) {
        verifier(el);
        majBilan();
      }
    });
  });

  // Étapes : le numéro se remplit quand l'étape est complète (sans afficher
  // d'erreur) — les champs requis valides, ou un choix fait à l'étape 2
  const etapes = [...form.querySelectorAll('[data-etape]')];
  const etapeComplete = (etape) => {
    const requis = [...etape.querySelectorAll('[required]')];
    if (requis.length) return requis.every((el) => !REGLES[el.name]?.(el.value.trim()));
    return Boolean(etape.querySelector('input[type="radio"]:checked'));
  };
  const majEtapes = () => {
    etapes.forEach((etape) => {
      const ok = etapeComplete(etape);
      etape.classList.toggle('is-complete', ok);
      const etat = etape.querySelector('[data-etape-etat]');
      if (etat) etat.textContent = ok ? t(' (complète)', ' (complete)') : '';
    });
  };
  form.addEventListener('input', majEtapes);
  form.addEventListener('change', majEtapes);
  majEtapes(); // champs pré-remplis par le navigateur au retour sur la page

  // Zone de texte qui s'agrandit avec le message (jusqu'à un plafond)
  const zone = form.elements.message;
  if (zone) {
    const ajuster = () => {
      zone.style.height = 'auto';
      zone.style.height = `${Math.min(zone.scrollHeight + 2, 420)}px`;
    };
    zone.addEventListener('input', ajuster);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const invalides = champs.filter((el) => !verifier(el));
    if (invalides.length) {
      status.textContent = invalides.length === 1
        ? t('Un champ est à corriger.', 'One field needs correcting.')
        : t(`${invalides.length} champs sont à corriger.`, `${invalides.length} fields need correcting.`);
      status.classList.remove('is-ok');
      status.classList.add('is-error');
      invalides[0].focus();
      return;
    }

    status.classList.remove('is-error');
    globalThis.location.href = buildMailto(form);
    status.textContent =
      t('Votre logiciel de messagerie va s’ouvrir avec le récapitulatif — il ne reste qu’à envoyer. À très vite.',
        'Your email app will open with a summary of your request — all that is left is to send it. Speak soon.');
    status.classList.add('is-ok');
  });
}
