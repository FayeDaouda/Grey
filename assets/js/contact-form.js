/* GREY CONCRETE — Formulaire de cadrage (page Contact).
   Site statique : l'envoi se fait pour l'instant en mailto: (le client
   email du visiteur s'ouvre avec le récapitulatif pré-rempli).
   TODO au moment de la mise en ligne : remplacer buildMailto() par un
   POST vers un service de formulaire (Formspree, Basin…) — voir plus bas. */

const DESTINATAIRE = 'contact@greyconcrete.sn'; // TODO : adresse à confirmer

function fieldValue(form, name) {
  const el = form.elements[name];
  if (!el) return '';
  // RadioNodeList (puces type/budget) comme input simple : .value suffit
  return (el.value ?? '').trim();
}

function buildMailto(form) {
  const nom = fieldValue(form, 'nom');
  const type = fieldValue(form, 'type') || 'Non précisé';
  const lignes = [
    `Nom : ${nom}`,
    `Email : ${fieldValue(form, 'email')}`,
    `Téléphone : ${fieldValue(form, 'telephone') || '—'}`,
    `Type de projet : ${type}`,
    `Localisation : ${fieldValue(form, 'localisation') || '—'}`,
    `Budget indicatif : ${fieldValue(form, 'budget') || '—'}`,
    '',
    'Projet :',
    fieldValue(form, 'message'),
  ];
  const sujet = `Demande de cadrage — ${type} — ${nom}`;
  return `mailto:${DESTINATAIRE}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(lignes.join('\n'))}`;
}

export function initContactForm() {
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;

  const status = form.querySelector('.cform__status');

  const clearInvalid = (el) => el.closest('.cform__field')?.classList.remove('is-invalid');
  form.querySelectorAll('input, textarea').forEach((el) => {
    el.addEventListener('input', () => clearInvalid(el));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    let firstInvalid = null;
    form.querySelectorAll('[required]').forEach((el) => {
      const ok = el.checkValidity();
      el.closest('.cform__field')?.classList.toggle('is-invalid', !ok);
      if (!ok && !firstInvalid) firstInvalid = el;
    });

    if (firstInvalid) {
      status.textContent = 'Merci de compléter les champs marqués d’un astérisque.';
      status.classList.remove('is-ok');
      firstInvalid.focus();
      return;
    }

    globalThis.location.href = buildMailto(form);
    status.textContent =
      'Votre logiciel de messagerie va s’ouvrir avec le récapitulatif — il ne reste qu’à envoyer. À très vite.';
    status.classList.add('is-ok');
  });
}
