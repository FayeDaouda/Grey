/* GREY CONCRETE — Langue de la page (français à la racine, anglais sous en/).
   Les modules qui écrivent du texte s'en servent : t('Fermer', 'Close'). */

export const EN = document.documentElement.lang === 'en';

export const t = (fr, en) => (EN ? en : fr);
