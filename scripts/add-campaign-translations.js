const fs = require('fs');
const path = require('path');

const localesDir = path.join(__dirname, '..', 'src', 'i18n', 'locales');

const campaignPageKeys = {
  en: {
    campaignPage: {
      notFound: 'Campaign Not Found',
      notFoundDesc: 'The requested campaign was not found.',
      backToList: 'Back to Campaign List',
      backToHome: 'Back to Home',
      loading: 'Loading campaign...',
      aboutTitle: 'About this Campaign',
      recentDonations: 'Recent Donations',
      noDonations: 'No donations yet. Be the first to support this campaign!',
      campaignProgress: 'Campaign Progress',
      goal: 'Goal:',
      raised: 'raised',
      chooseReward: 'Choose Your Reward',
      customAmount: 'Custom Amount',
      customAmountDesc: 'Choose your own donation amount',
      enterAmount: 'Enter amount',
      donateNow: 'Donate Now',
      limited: 'Limited:',
      startDate: 'Start Date:',
      endDate: 'End Date:',
      cryptoDonate: 'Donate with Cryptocurrency',
      cryptoDesc: "Send ETH directly to this campaign's wallet:",
      copy: 'Copy',
      copied: 'Copied!',
      cryptoWarning: 'Only send ETH to this address. Other cryptocurrencies may be lost forever.',
      important: 'Important:'
    }
  },
  he: {
    campaignPage: {
      notFound: 'הקמפיין לא נמצא',
      notFoundDesc: 'הקמפיין המבוקש לא נמצא.',
      backToList: 'חזרה לרשימת הקמפיינים',
      backToHome: 'חזרה לדף הבית',
      loading: 'טוען קמפיין...',
      aboutTitle: 'אודות הקמפיין',
      recentDonations: 'תרומות אחרונות',
      noDonations: 'אין תרומות עדיין. היו הראשונים לתמוך בקמפיין הזה!',
      campaignProgress: 'התקדמות הקמפיין',
      goal: 'יעד:',
      raised: 'גויס',
      chooseReward: 'בחרו תגמול',
      customAmount: 'סכום מותאם אישית',
      customAmountDesc: 'בחרו את סכום התרומה שלכם',
      enterAmount: 'הזינו סכום',
      donateNow: 'תרמו עכשיו',
      limited: 'מוגבל:',
      startDate: 'תאריך התחלה:',
      endDate: 'תאריך סיום:',
      cryptoDonate: 'תרמו במטבע דיגיטלי',
      cryptoDesc: 'שלחו ETH ישירות לארנק הקמפיין:',
      copy: 'העתק',
      copied: 'הועתק!',
      cryptoWarning: 'שלחו רק ETH לכתובת זו. מטבעות דיגיטליים אחרים עלולים ללכת לאיבוד.',
      important: 'חשוב:'
    }
  },
  es: {
    campaignPage: {
      notFound: 'Campaña no encontrada',
      notFoundDesc: 'La campaña solicitada no fue encontrada.',
      backToList: 'Volver a la lista',
      backToHome: 'Volver al inicio',
      loading: 'Cargando campaña...',
      aboutTitle: 'Sobre esta campaña',
      recentDonations: 'Donaciones recientes',
      noDonations: '¡Aún no hay donaciones. Sé el primero en apoyar esta campaña!',
      campaignProgress: 'Progreso de la campaña',
      goal: 'Meta:',
      raised: 'recaudado',
      chooseReward: 'Elige tu recompensa',
      customAmount: 'Monto personalizado',
      customAmountDesc: 'Elige tu propio monto de donación',
      enterAmount: 'Ingresa el monto',
      donateNow: 'Donar ahora',
      limited: 'Limitado:',
      startDate: 'Fecha de inicio:',
      endDate: 'Fecha de fin:',
      cryptoDonate: 'Donar con criptomoneda',
      cryptoDesc: 'Envía ETH directamente a la billetera de esta campaña:',
      copy: 'Copiar',
      copied: '¡Copiado!',
      cryptoWarning: 'Solo envía ETH a esta dirección. Otras criptomonedas pueden perderse para siempre.',
      important: 'Importante:'
    }
  },
  fr: {
    campaignPage: {
      notFound: 'Campagne introuvable',
      notFoundDesc: 'La campagne demandée est introuvable.',
      backToList: 'Retour à la liste',
      backToHome: "Retour à l'accueil",
      loading: 'Chargement de la campagne...',
      aboutTitle: 'À propos de cette campagne',
      recentDonations: 'Dons récents',
      noDonations: 'Pas encore de dons. Soyez le premier à soutenir cette campagne !',
      campaignProgress: 'Progression de la campagne',
      goal: 'Objectif :',
      raised: 'collecté',
      chooseReward: 'Choisissez votre récompense',
      customAmount: 'Montant personnalisé',
      customAmountDesc: 'Choisissez votre propre montant de don',
      enterAmount: 'Entrez le montant',
      donateNow: 'Faire un don',
      limited: 'Limité :',
      startDate: 'Date de début :',
      endDate: 'Date de fin :',
      cryptoDonate: 'Donner en cryptomonnaie',
      cryptoDesc: 'Envoyez des ETH directement au portefeuille de cette campagne :',
      copy: 'Copier',
      copied: 'Copié !',
      cryptoWarning: "Envoyez uniquement des ETH à cette adresse. D'autres cryptomonnaies pourraient être perdues.",
      important: 'Important :'
    }
  },
  de: {
    campaignPage: {
      notFound: 'Kampagne nicht gefunden',
      notFoundDesc: 'Die angeforderte Kampagne wurde nicht gefunden.',
      backToList: 'Zurück zur Liste',
      backToHome: 'Zurück zur Startseite',
      loading: 'Kampagne wird geladen...',
      aboutTitle: 'Über diese Kampagne',
      recentDonations: 'Letzte Spenden',
      noDonations: 'Noch keine Spenden. Seien Sie der Erste, der diese Kampagne unterstützt!',
      campaignProgress: 'Kampagnenfortschritt',
      goal: 'Ziel:',
      raised: 'gesammelt',
      chooseReward: 'Wählen Sie Ihre Belohnung',
      customAmount: 'Benutzerdefinierter Betrag',
      customAmountDesc: 'Wählen Sie Ihren eigenen Spendenbetrag',
      enterAmount: 'Betrag eingeben',
      donateNow: 'Jetzt spenden',
      limited: 'Begrenzt:',
      startDate: 'Startdatum:',
      endDate: 'Enddatum:',
      cryptoDonate: 'Mit Kryptowährung spenden',
      cryptoDesc: 'Senden Sie ETH direkt an die Wallet dieser Kampagne:',
      copy: 'Kopieren',
      copied: 'Kopiert!',
      cryptoWarning: 'Senden Sie nur ETH an diese Adresse. Andere Kryptowährungen können verloren gehen.',
      important: 'Wichtig:'
    }
  },
  ru: {
    campaignPage: {
      notFound: 'Кампания не найдена',
      notFoundDesc: 'Запрашиваемая кампания не найдена.',
      backToList: 'Вернуться к списку',
      backToHome: 'На главную',
      loading: 'Загрузка кампании...',
      aboutTitle: 'Об этой кампании',
      recentDonations: 'Последние пожертвования',
      noDonations: 'Пожертвований пока нет. Будьте первым, кто поддержит эту кампанию!',
      campaignProgress: 'Прогресс кампании',
      goal: 'Цель:',
      raised: 'собрано',
      chooseReward: 'Выберите награду',
      customAmount: 'Произвольная сумма',
      customAmountDesc: 'Выберите свою сумму пожертвования',
      enterAmount: 'Введите сумму',
      donateNow: 'Пожертвовать',
      limited: 'Ограничено:',
      startDate: 'Дата начала:',
      endDate: 'Дата окончания:',
      cryptoDonate: 'Пожертвовать криптовалютой',
      cryptoDesc: 'Отправьте ETH напрямую на кошелёк этой кампании:',
      copy: 'Копировать',
      copied: 'Скопировано!',
      cryptoWarning: 'Отправляйте только ETH на этот адрес. Другие криптовалюты могут быть потеряны навсегда.',
      important: 'Важно:'
    }
  }
};

for (const [lang, keys] of Object.entries(campaignPageKeys)) {
  const filePath = path.join(localesDir, lang, 'translation.json');
  const existing = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const updated = { ...existing, ...keys };
  fs.writeFileSync(filePath, JSON.stringify(updated, null, 2) + '\n', 'utf8');
  console.log('Updated:', lang);
}
console.log('Done');
