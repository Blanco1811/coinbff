// This file contains test data for the campaign landing page
// You can use this to test the page without needing a database

const testCampaign = {
  id: "test-campaign-1",
  name: "קמפיין לעזרה לילדים",
  shortDescription: "עזרו לנו לגייס כספים לתמיכה בילדים נזקקים בקהילה שלנו",
  longDescription: "אנו מבקשים את עזרתכם בגיוס כספים למען ילדים נזקקים בקהילה שלנו. הכספים שייאספו ישמשו למימון תוכניות חינוכיות, ארוחות, ציוד לימודי וטיפולים רפואיים.\n\nבשנה האחרונה, הצלחנו לעזור ליותר מ-200 ילדים, אך עדיין יש צורך גדול. עם תמיכתכם, נוכל להגיע ליותר ילדים ולהעניק להם את התמיכה שהם זקוקים לה.\n\nכל תרומה, קטנה כגדולה, תעשה הבדל משמעותי בחייהם של ילדים אלה. תודה על תמיכתכם!",
  financialGoal: 50000,
  startDate: new Date("2025-05-01"),
  endDate: new Date("2025-07-31"),
  autoCompleteOnGoal: true,
  
  // Media
  mainImage: "/uploads/9991b83a-bd9b-40dc-8b7d-527ae8d9f3a7.jpg",
  videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  
  // Design
  colorPalette: JSON.stringify({
    primary: "#2C3E50",
    secondary: "#3498DB",
    accent: "#E74C3C",
    background: "#ECF0F1"
  }),
  interfaceDescription: "ממשק נקי ומודרני עם דגש על תמונות של ילדים שנעזרו בתוכנית",
  
  // Settings
  allowDonorMessages: true,
  allowAnonymousDonations: true,
  showDonationsPublicly: true,
  
  // Creator
  creatorId: "user-1",
  creator: {
    id: "user-1",
    firstName: "דוד",
    lastName: "כהן",
    email: "david@example.com"
  },
  
  // Sample donations
  donations: [
    {
      id: "donation-1",
      amount: 100,
      isAnonymous: true,
      message: null,
      donorName: "אנונימי",
      createdAt: new Date("2025-05-02")
    },
    {
      id: "donation-2",
      amount: 250,
      isAnonymous: false,
      message: "בהצלחה עם הקמפיין המדהים!",
      donorName: "שרה לוי",
      createdAt: new Date("2025-05-03")
    },
    {
      id: "donation-3",
      amount: 500,
      isAnonymous: false,
      message: "תמשיכו בעבודה הנהדרת",
      donorName: "יעקב ישראלי",
      createdAt: new Date("2025-05-04")
    }
  ]
};

module.exports = { testCampaign };