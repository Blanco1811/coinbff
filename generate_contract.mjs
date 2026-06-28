import {
    Document, Packer, Paragraph, TextRun, HeadingLevel,
    AlignmentType, PageBreak, SectionType, BorderStyle,
    Table, TableRow, TableCell, WidthType, Header, Footer,
    HorizontalPositionAlign, VerticalPositionAlign
} from "docx";
import { writeFileSync } from "fs";

// ─── Helper: RTL paragraph (Hebrew) ───────────────────────────────────────────
function rtl(text, opts = {}) {
    return new Paragraph({
        bidirectional: true,
        alignment: AlignmentType.RIGHT,
        spacing: { after: opts.after ?? 120, before: opts.before ?? 0 },
        heading: opts.heading,
        children: [
            new TextRun({
                text,
                rightToLeft: true,
                bold: opts.bold ?? false,
                size: opts.size ?? 24,
                font: "David",
                color: opts.color ?? "000000",
            }),
        ],
    });
}

// ─── Helper: LTR paragraph (English) ─────────────────────────────────────────
function ltr(text, opts = {}) {
    return new Paragraph({
        alignment: opts.center ? AlignmentType.CENTER : AlignmentType.LEFT,
        spacing: { after: opts.after ?? 120, before: opts.before ?? 0 },
        heading: opts.heading,
        children: [
            new TextRun({
                text,
                bold: opts.bold ?? false,
                size: opts.size ?? 24,
                font: "Calibri",
                color: opts.color ?? "000000",
            }),
        ],
    });
}

function divider() {
    return new Paragraph({
        border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "888888" } },
        spacing: { after: 200, before: 200 },
        children: [],
    });
}

function pageBreak() {
    return new Paragraph({ children: [new PageBreak()] });
}

// ════════════════════════════════════════════════════════════════════════════
//  HEBREW CONTRACT
// ════════════════════════════════════════════════════════════════════════════
const hebrewParagraphs = [
    // Title
    rtl("חוזה שכירות", { bold: true, size: 36, after: 100 }),
    rtl("שנערך ונחתם בתל אביב-יפו, ביום ב׳ במרץ 2026", { after: 300, size: 22 }),

    rtl("בין", { bold: true }),
    rtl("יהודה גולדנר, ת.ז. 039299540, מרחוב בני גאולים 7, כפר ידידיה"),
    rtl("ובשמו ובשם יקיר גולדנר, ת.ז. 039299557"),
    rtl('(להלן: "בעל הדירה")    מצד אחד', { bold: true, after: 200 }),

    rtl("לבין"),
    rtl("אוון בלנד אלברט, ת.ז. 3 2861604 0"),
    rtl('(להלן: "השוכר")    מצד שני', { bold: true, after: 300 }),

    divider(),

    // מבוא
    rtl("מבוא", { bold: true, size: 28, after: 100 }),
    rtl(
        'בעל הדירה הינו בעל הזכויות הרשום של דירה בת 3 חדרים על הצמדותיה וחניה, ברחוב בגין 158 בתל אביב-יפו (להלן: "הדירה");'
    ),
    rtl(
        "בעל הדירה מעוניין להשכיר את הדירה לשוכר, והשוכר מעוניין לשכור את הדירה מבעל הדירה בשכירות בלתי מוגנת, בכפוף לתנאים ולהתחייבויות המפורטים בחוזה זה להלן;"
    ),
    rtl("לפיכך מוסכם ומותנה בין הצדדים כי:", { after: 200 }),

    divider(),

    // 1. הצהרות הצדדים
    rtl("1. הצהרות הצדדים", { bold: true, size: 26, after: 100 }),
    rtl("1.1 בעל הדירה מצהיר כדלקמן:"),
    rtl(
        "כי לא העניק לצד שלישי זכות חזקה נוגדת על הדירה, וכי אין כל מניעה חוקית לשימוש בדירה לצרכי מגורים ולהתקשרותו בחוזה זה."
    ),
    rtl(
        "כי הדירה ראויה למגורים, נמסרת לשוכר כשהיא ריקה מכל אדם וחפץ, מלבד הפריטים ברשימת התכולה (נספח א׳)."
    ),
    rtl(
        "כי לא ידוע לו על עבודות תמ\"א 38 או שיפוצים בבניין בתקופת השכירות, ויודיע מיד אם יוודע לו על כך."
    ),
    rtl("1.2 השוכר מצהיר כדלקמן:"),
    rtl(
        'כי קרא והבין את הוראות חוזה זה, ומצא את הדירה במצבה כפי שהיא (As-Is) מתאימה למטרותיו ובמצב תקין, בכפוף לפגמים בפרוטוקול מצב הדירה (נספח ב׳).'
    ),
    rtl("הצדדים ערכו יחד בדיקה של הדירה וחתמו על פרוטוקול מצב הדירה במעמד מסירת המפתח.", { after: 200 }),

    divider(),

    // 2. מטרת השכירות
    rtl("2. מטרת השכירות", { bold: true, size: 26, after: 100 }),
    rtl("השוכר מתחייב כי בכל תקופת השכירות, השימוש בדירה יהיה למטרת מגורים בלבד.", { after: 200 }),

    divider(),

    // 3. תקופת השכירות
    rtl("3. תקופת השכירות", { bold: true, size: 26, after: 100 }),
    rtl("3.1 תקופת השכירות הבסיסית תהיה 12 (שנים-עשר) חודשים."),
    rtl("תחל ביום 2 במרץ 2026 ותסתיים ביום 2 במרץ 2027."),
    rtl(
        '3.2 אופציה להארכה: עם תום תקופת השכירות הבסיסית, תהיה לשוכר אופציה להאריך את תקופת השכירות בשנה נוספת, בכפוף להודעה בכתב לבעל הדירה לא יאוחר מ-60 (שישים) ימים לפני תום התקופה.'
    ),
    rtl(
        "3.3 דמי השכירות בתקופת האופציה לא יעלו על 10% (עשרה אחוזים) מעל דמי השכירות שנקבעו בסעיף 4.1, דהיינו לא יעלו על 10,450 ש\"ח לחודש.",
        { after: 200 }
    ),

    divider(),

    // 4. דמי השכירות
    rtl("4. דמי השכירות", { bold: true, size: 26, after: 100 }),
    rtl(
        "4.1 עבור שכירת הדירה ישלם השוכר לבעל הדירה דמי שכירות בסך 9,500 ש\"ח (תשעת אלפים וחמש מאות שקלים חדשים) לחודש."
    ),
    rtl("4.2 דמי השכירות ישולמו מראש ב-1 (אחד) לכל חודש, לחשבון בנק שיציין בעל הדירה."),
    rtl("4.3 רק קבלת הכסף בחשבון בעל הדירה תחשב כתשלום דמי שכירות."),
    rtl("4.4 השוכר ישלם דמי שכירות אף אם לא עשה שימוש בדירה.", { after: 200 }),

    divider(),

    // 5. מיסים ותשלומים שוטפים
    rtl("5. מיסים ותשלומים שוטפים", { bold: true, size: 26, after: 100 }),
    rtl("5.1 השוכר מתחייב לשאת בכל התשלומים השוטפים: חשמל, מים, ארנונה, גז וועד בית."),
    rtl("5.2 תוך 30 יום מחתימת החוזה יעביר השוכר את החשבונות על שמו ויציג אסמכתא לבעל הדירה."),
    rtl(
        "5.3 בעל הדירה ישא בכל המיסים, האגרות וההיטלים החלים על בעל דירה, ובתשלומים לתחזוקת הבניין שהם מעבר לועד הבית השוטף.",
        { after: 200 }
    ),

    divider(),

    // 6. תיקונים ושמירה על הדירה
    rtl("6. תיקונים ושמירה על הדירה", { bold: true, size: 26, after: 100 }),
    rtl("6.1 השוכר מתחייב לשמור על הדירה כפי שקיבלה, בכפוף לבלאי סביר."),
    rtl(
        "6.2 בעל הדירה יתקן על חשבונו כל קלקול הנובע מבלאי סביר (חשמל, אינסטלציה, מים, דוד, מזגנים, קירות, חלונות, דלתות) תוך 30 יום מהודעת השוכר."
    ),
    rtl("6.3 תקלה דחופה שאינה מאפשרת מגורים — תתוקן תוך 3 ימים."),
    rtl("6.4 נזק שנגרם כתוצאה משימוש לא סביר או רשלנות השוכר — יתוקן על חשבת השוכר."),
    rtl("6.5 השוכר מתחייב לא להחזיק בעלי חיים ללא הסכמה מפורשת בכתב של בעל הדירה.", { after: 200 }),

    divider(),

    // 7. שינויים בדירה
    rtl("7. שינויים בדירה", { bold: true, size: 26, after: 100 }),
    rtl("7.1 השוכר מתחייב שלא לבצע כל שינוי, תוספת או הריסה בדירה ללא אישור מראש ובכתב של בעל הדירה."),
    rtl(
        "7.2 שינויים שבוצעו שלא כדין — בעל הדירה יוכל לדרוש החזרת המצב לקדמותו, או לאפשר את השינויים לרכושו ללא תמורה.",
        { after: 200 }
    ),

    divider(),

    // 8. ביטוח
    rtl("8. ביטוח", { bold: true, size: 26, after: 100 }),
    rtl("8.1 בעל הדירה יערוך ביטוח מבנה לדירה לכל תקופת השכירות."),
    rtl("8.2 השוכר אחראי לביטוח תכולתו האישית.", { after: 200 }),

    divider(),

    // 9. אחריות לנזקים
    rtl("9. אחריות לנזקים כלפי צדדים שלישיים", { bold: true, size: 26, after: 100 }),
    rtl("9.1 השוכר אחראי לכל נזק לצד שלישי עקב שימושו בדירה."),
    rtl("9.2 אחריות בעל הדירה מוגבלת למפגעים שהיו ידועים לו מראש.", { after: 200 }),

    divider(),

    // 10. העברת זכות השכירות
    rtl("10. העברת זכות השכירות", { bold: true, size: 26, after: 100 }),
    rtl("זכות השכירות הינה אישית. השוכר מתחייב שלא להעביר, לשעבד או למסור לאחר את זכויותיו.", { after: 200 }),

    divider(),

    // 11. החזרת הדירה
    rtl("11. החזרת הדירה", { bold: true, size: 26, after: 100 }),
    rtl(
        "11.1 בתום תקופת השכירות, יחזיר השוכר את הדירה לבעל הדירה לאחר צביעה ע\"י צבעי מקצועי, פנויה מכל אדם וחפץ, במצב כפי שקיבלה (בכפוף לבלאי סביר)."
    ),
    rtl(
        "11.2 כל יום של איחור בפינוי — פיצוי מוסכם של 400 ₪ ליום, ללא צורך בהוכחת נזק.",
        { after: 200 }
    ),

    divider(),

    // 12. הפרת החוזה
    rtl("12. הפרת החוזה", { bold: true, size: 26, after: 100 }),
    rtl("הפרות יסודיות כוללות: עיכוב בתשלום שכר דירה; אי-פינוי; החזקת בעלי חיים ללא אישור; גרימת נזק בלתי מידתי."),
    rtl(
        "בהפרה יסודית שלא תוקנה תוך 7 ימים מדרישה בכתב — בעל הדירה רשאי לבטל החוזה ולדרוש פינוי מיידי.",
        { after: 200 }
    ),

    divider(),

    // 13. בטחונות
    rtl("13. בטחונות", { bold: true, size: 26, after: 100 }),
    rtl(
        "13.1 השוכר יפקיד במעמד חתימת החוזה פיקדון כספי או ערבות בנקאית אוטונומית בסך 19,000 ש\"ח (תשעה-עשר אלף שקלים חדשים) בידי בעל הדירה, שתהיה בתוקף לכל תקופת השכירות ו-30 יום לאחריה.",
    ),
    rtl(
        "13.2 בעל הדירה רשאי לממש את הפיקדון בהפרה יסודית, בכפוף להתראה של 14 יום בכתב."
    ),
    rtl(
        "13.3 בפינוי תקין ועם הצגת אישורי תשלום — יוחזר הפיקדון תוך יום עסקים אחד."
    ),
    rtl("13.4 הפיקדון יוחזק ללא ריבית.", { after: 200 }),

    divider(),

    // 14. אי-תחולת הגנת הדייר
    rtl("14. אי-תחולת דיני הגנת הדייר", { bold: true, size: 26, after: 100 }),
    rtl(
        "השוכר מצהיר כי ידוע לו שהדירה פנויה מכל דייר מוגן ולכן לא יחולו עליה הוראות חוק הגנת הדייר (נוסח משולב) תשל\"ב–1972."
    ),
    rtl("השוכר מאשר כי לא שילם דמי מפתח ולא יהיה זכאי להם.", { after: 200 }),

    divider(),

    // 15. כללי
    rtl("15. הוראות כלליות", { bold: true, size: 26, after: 100 }),
    rtl("15.1 חוזה זה מהווה את מלוא ההסכמה בין הצדדים ומחליף כל הסכמה קודמת."),
    rtl("15.2 כל שינוי בחוזה ייעשה בכתב ובחתימת שני הצדדים."),
    rtl("15.3 סמכות השיפוט: בתי המשפט בתל אביב.", { after: 300 }),

    divider(),

    // חתימות
    rtl("חתימות", { bold: true, size: 28, after: 200 }),
    rtl("______________________________           ______________________________"),
    rtl("   בעל הדירה: יהודה גולדנר                          השוכר: אוון בלנד אלברט"),
    rtl("   ת.ז. 039299540                                              ת.ז. 3 2861604 0", { after: 300 }),

    pageBreak(),
];

// ════════════════════════════════════════════════════════════════════════════
//  ENGLISH CONTRACT
// ════════════════════════════════════════════════════════════════════════════
const englishParagraphs = [
    // Language Supremacy Notice
    new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 100, before: 200 },
        children: [
            new TextRun({
                text: "⚠  LANGUAGE SUPREMACY CLAUSE  ⚠",
                bold: true, size: 28, font: "Calibri", color: "C00000",
            }),
        ],
    }),
    new Paragraph({
        alignment: AlignmentType.LEFT,
        spacing: { after: 80, before: 0 },
        children: [
            new TextRun({
                text:
                    "This English translation is provided as a courtesy for parties whose primary language is English. " +
                    "The parties explicitly acknowledge that the Hebrew version of this Agreement is the definitive, " +
                    "legally binding version. In the event of any ambiguity, discrepancy, or difference in meaning " +
                    "between the Hebrew and English versions — whether arising from translation limitations, linguistic " +
                    "nuance, or any other reason — the meaning and interpretation of the HEBREW version shall prevail " +
                    "in all circumstances.",
                size: 22, font: "Calibri", bold: false,
            }),
        ],
    }),
    divider(),

    ltr("TENANCY AGREEMENT", { bold: true, size: 36, center: true, after: 100 }),
    ltr("Executed and signed in Tel Aviv-Jaffa, on March 2, 2026", { center: true, size: 22, after: 300 }),

    ltr("BETWEEN"),
    ltr("Yehuda Goldner, ID No. 039299540, 7 Bnei Geulim St., Kfar Yedidya"),
    ltr("Acting also on behalf of Yakir Goldner, ID No. 039299557"),
    ltr('(hereinafter: "Landlord")  — First Party', { bold: true, after: 200 }),

    ltr("AND"),
    ltr("Owen Bland Albert, ID No. 3 2861604 0"),
    ltr('(hereinafter: "Tenant")  — Second Party', { bold: true, after: 300 }),

    divider(),

    ltr("PREAMBLE", { bold: true, size: 28, after: 100 }),
    ltr(
        'The Landlord is the registered owner of a 3-room apartment with its appurtenances and parking, at 158 Begin St., Tel Aviv-Jaffa (hereinafter: "the Apartment"). The Landlord wishes to lease the Apartment to the Tenant, and the Tenant wishes to lease the Apartment as an unprotected tenancy, subject to the terms set out below.'
    ),
    ltr("The parties therefore agree as follows:", { after: 200 }),

    divider(),

    ltr("1. DECLARATIONS", { bold: true, size: 26, after: 100 }),
    ltr("1.1 Landlord declares: no conflicting rights have been granted; Apartment is fit for habitation and will be delivered vacant except for listed contents (Appendix A); no knowledge of TAMA 38 works during the tenancy period."),
    ltr("1.2 Tenant declares: Apartment has been inspected and accepted as-is, subject to defects noted in the Condition Protocol (Appendix B).", { after: 200 }),

    divider(),

    ltr("2. PURPOSE", { bold: true, size: 26, after: 100 }),
    ltr("The Apartment shall be used for residential purposes only.", { after: 200 }),

    divider(),

    ltr("3. TENANCY PERIOD & OPTION", { bold: true, size: 26, after: 100 }),
    ltr("3.1  Basic Period: 12 (twelve) months from March 2, 2026 to March 2, 2027."),
    ltr(
        "3.2  Renewal Option: The Tenant shall have the option to extend the tenancy for one additional year, provided written notice is given to the Landlord no later than 60 (sixty) days before expiry of the basic period."
    ),
    ltr(
        "3.3  Rent Cap: The monthly rent during any option period shall not exceed 10% (ten percent) above the base rent stipulated in Section 4.1, i.e., shall not exceed NIS 10,450 per month.",
        { after: 200 }
    ),

    divider(),

    ltr("4. RENT", { bold: true, size: 26, after: 100 }),
    ltr("4.1  Monthly Rent: NIS 9,500 (Nine Thousand Five Hundred New Israeli Shekels)."),
    ltr("4.2  Payable: in advance on the 1st of each calendar month to the Landlord's designated bank account."),
    ltr("4.3  Payment is deemed received only upon actual credit to the Landlord's account."),
    ltr("4.4  Rent is due whether or not the Tenant occupies the Apartment.", { after: 200 }),

    divider(),

    ltr("5. TAXES & RUNNING EXPENSES", { bold: true, size: 26, after: 100 }),
    ltr("5.1  Tenant shall bear: electricity, water, municipal property tax (arnona), gas, and building maintenance fees."),
    ltr("5.2  Within 30 days of signing, Tenant shall transfer accounts to his name and provide evidence to Landlord."),
    ltr("5.3  Landlord shall bear: all statutory taxes and levies applicable to property owners, and extraordinary building maintenance beyond routine fees.", { after: 200 }),

    divider(),

    ltr("6. MAINTENANCE & REPAIRS", { bold: true, size: 26, after: 100 }),
    ltr("6.1  Tenant shall maintain the Apartment in the condition received, subject to fair wear and tear."),
    ltr("6.2  Landlord shall repair (at Landlord's cost) all defects arising from fair wear and tear within 30 days of notice."),
    ltr("6.3  Urgent defects preventing reasonable habitation shall be repaired within 3 days."),
    ltr("6.4  Damage caused by Tenant's unreasonable use or negligence shall be repaired at Tenant's cost."),
    ltr("6.5  Pets are prohibited without Landlord's prior written consent.", { after: 200 }),

    divider(),

    ltr("7. ALTERATIONS", { bold: true, size: 26, after: 100 }),
    ltr("7.1  Tenant shall not make alterations, additions, or demolitions without prior written approval."),
    ltr("7.2  Unauthorized alterations: Landlord may demand restoration or retain improvements without compensation.", { after: 200 }),

    divider(),

    ltr("8. INSURANCE", { bold: true, size: 26, after: 100 }),
    ltr("8.1  Landlord shall maintain property/structure insurance throughout the tenancy."),
    ltr("8.2  Tenant is responsible for insuring personal contents.", { after: 200 }),

    divider(),

    ltr("9. LIABILITY TO THIRD PARTIES", { bold: true, size: 26, after: 100 }),
    ltr("9.1  Tenant is liable for all damage to third parties arising from Tenant's use of the Apartment."),
    ltr("9.2  Landlord's liability is limited to defects known to Landlord prior to the tenancy.", { after: 200 }),

    divider(),

    ltr("10. ASSIGNMENT", { bold: true, size: 26, after: 100 }),
    ltr("The tenancy right is personal. Tenant shall not assign, pledge, or sublet.", { after: 200 }),

    divider(),

    ltr("11. RETURN OF APARTMENT", { bold: true, size: 26, after: 100 }),
    ltr("11.1  Upon expiry, Tenant shall return the Apartment freshly painted by a professional painter, vacant, and in the condition received (subject to fair wear and tear)."),
    ltr("11.2  Liquidated damages for late vacation: NIS 400 per day, payable without proof of actual damage.", { after: 200 }),

    divider(),

    ltr("12. BREACH", { bold: true, size: 26, after: 100 }),
    ltr("Material breaches include: delayed rent; failure to vacate; keeping pets without consent; disproportionate damage."),
    ltr("Uncured material breach (7 days after written notice): Landlord may terminate Agreement and demand immediate vacation.", { after: 200 }),

    divider(),

    ltr("13. SECURITY DEPOSIT", { bold: true, size: 26, after: 100 }),
    ltr(
        "13.1  Upon signing, Tenant shall deposit NIS 19,000 (Nineteen Thousand New Israeli Shekels) as a cash deposit or autonomous bank guarantee, valid throughout the tenancy and for 30 days thereafter."
    ),
    ltr("13.2  Landlord may draw on the deposit upon material breach, subject to 14 days written notice."),
    ltr("13.3  Deposit shall be returned within one business day of vacation, provided all accounts are settled and Apartment is in order."),
    ltr("13.4  Deposit is held without interest.", { after: 200 }),

    divider(),

    ltr("14. UNPROTECTED TENANCY", { bold: true, size: 26, after: 100 }),
    ltr("Tenant acknowledges this is an unprotected tenancy under the Tenants' Protection Law (Consolidated Version) 5732-1972. No key money has been paid. Tenant waives all key-money rights.", { after: 200 }),

    divider(),

    ltr("15. GENERAL PROVISIONS", { bold: true, size: 26, after: 100 }),
    ltr("15.1  This Agreement constitutes the entire agreement between the parties and supersedes all prior agreements."),
    ltr("15.2  Amendments shall be in writing and signed by both parties."),
    ltr("15.3  Governing law: Israeli law. Jurisdiction: Courts of Tel Aviv.", { after: 300 }),

    divider(),

    ltr("SIGNATURES", { bold: true, size: 28, after: 200 }),
    ltr("______________________________           ______________________________"),
    ltr("   Landlord: Yehuda Goldner                          Tenant: Owen Bland Albert"),
    ltr("   ID No. 039299540                                      ID No. 3 2861604 0", { after: 300 }),
];

// ════════════════════════════════════════════════════════════════════════════
//  BUILD DOCUMENT
// ════════════════════════════════════════════════════════════════════════════
const doc = new Document({
    sections: [
        {
            properties: {
                type: SectionType.CONTINUOUS,
            },
            children: [
                // Hebrew
                ...hebrewParagraphs,
                // separator + English
                new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { before: 400, after: 400 },
                    children: [
                        new TextRun({
                            text: "════════════════════════════════════════════════════════",
                            size: 20, font: "Calibri",
                        }),
                    ],
                }),
                new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 400 },
                    children: [
                        new TextRun({
                            text: "ENGLISH TRANSLATION (Hebrew Version Prevails)",
                            bold: true, size: 32, font: "Calibri", color: "1F4E79",
                        }),
                    ],
                }),
                ...englishParagraphs,
            ],
        },
    ],
});

const buffer = await Packer.toBuffer(doc);
const outPath = String.raw`C:\Users\goldn\Desktop\חוזה שכירות - אוון אלברט 2026.docx`;
writeFileSync(outPath, buffer);
console.log("✅  Created:", outPath);
