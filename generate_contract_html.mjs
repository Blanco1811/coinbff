import { writeFileSync } from "fs";

const html = `<!DOCTYPE html>
<html lang="he">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>חוזה שכירות - אוון בלנד אלברט 2026</title>
<style>
  body { font-family: 'Arial', sans-serif; max-width: 900px; margin: 40px auto; padding: 20px; color: #111; line-height: 1.8; }
  .he { direction: rtl; text-align: right; font-size: 14pt; margin-bottom: 6px; }
  .en { direction: ltr; text-align: left; font-size: 12pt; margin-bottom: 6px; }
  h1 { font-size: 26pt; }
  h2 { font-size: 16pt; border-bottom: 2px solid #333; padding-bottom: 4px; margin-top: 24px; }
  .section-title { font-size: 14pt; font-weight: bold; margin-top: 20px; }
  hr { border: none; border-top: 1.5px solid #888; margin: 20px 0; }
  .signatures { margin-top: 40px; }
  .sig-line { display: flex; justify-content: space-between; margin-top: 60px; }
  .sig-block { width: 45%; text-align: center; border-top: 1px solid #333; padding-top: 8px; }
  .page-break { page-break-before: always; margin-top: 40px; }
  .lang-separator { text-align: center; font-size: 18pt; color: #1F4E79; font-weight: bold; margin: 40px 0 20px; padding: 10px; border: 2px solid #1F4E79; }
  .supremacy-box { background: #fff3cd; border: 2px solid #C00000; padding: 15px; margin: 20px 0; direction: ltr; }
  .supremacy-box h3 { color: #C00000; margin: 0 0 8px; }
  .indent { margin-right: 24px; }
  .indent-en { margin-left: 24px; }
  @media print {
    .page-break { page-break-before: always; }
    body { margin: 20px; }
  }
</style>
</head>
<body>

<!-- ═══════════════════════════════════ HEBREW ═══════════════════════════════════ -->

<div style="direction:rtl; text-align:center;">
  <h1 class="he" style="text-align:center;">חוזה שכירות</h1>
  <p class="he" style="text-align:center;">שנערך ונחתם בתל אביב-יפו, ביום שני, 2 במרץ 2026</p>
</div>

<hr>

<p class="he"><strong>בין</strong></p>
<p class="he">יהודה גולדנר, ת.ז. 039299540, מרחוב בני גאולים 7, כפר ידידיה</p>
<p class="he">ובשמו ובשם יקיר גולדנר, ת.ז. 039299557</p>
<p class="he"><strong>(להלן: "בעל הדירה") — מצד אחד</strong></p>

<p class="he"><strong>לבין</strong></p>
<p class="he">אוון בלנד אלברט, ת.ז. 3 2861604 0</p>
<p class="he"><strong>(להלן: "השוכר") — מצד שני</strong></p>

<hr>

<h2 class="he">מבוא</h2>
<p class="he">בעל הדירה הינו בעל הזכויות הרשום של דירה בת 3 חדרים על הצמדותיה וחניה, ברחוב בגין 158, תל אביב-יפו (להלן: "הדירה").</p>
<p class="he">בעל הדירה מעוניין להשכיר את הדירה לשוכר, והשוכר מעוניין לשכור את הדירה בשכירות בלתי מוגנת, בכפוף לתנאים המפורטים בחוזה זה.</p>
<p class="he"><strong>לפיכך מוסכם ומותנה בין הצדדים כי:</strong></p>

<hr>

<div class="section-title he">1. הצהרות הצדדים</div>
<p class="he"><strong>1.1 בעל הדירה מצהיר:</strong></p>
<p class="he indent">כי לא העניק לצד שלישי זכות חזקה נוגדת על הדירה; כי אין כל מניעה חוקית לשימוש בדירה לצרכי מגורים; כי הדירה ראויה למגורים ונמסרת לשוכר כשהיא ריקה מכל אדם וחפץ מלבד הפריטים ברשימת התכולה (נספח א'); כי לא ידוע לו על עבודות תמ"א 38 בתקופת השכירות.</p>
<p class="he"><strong>1.2 השוכר מצהיר:</strong></p>
<p class="he indent">כי בדק את הדירה ומצאה מתאימה למטרותיו ובמצב תקין (As-Is), בכפוף לפגמים בפרוטוקול מצב הדירה (נספח ב'); כי חתם על הפרוטוקול במעמד מסירת המפתח.</p>

<hr>

<div class="section-title he">2. מטרת השכירות</div>
<p class="he">השוכר מתחייב כי השימוש בדירה יהיה למטרת מגורים בלבד.</p>

<hr>

<div class="section-title he">3. תקופת השכירות ואופציה</div>
<p class="he"><strong>3.1 תקופה בסיסית:</strong> 12 (שנים-עשר) חודשים, מיום 2 במרץ 2026 עד יום 2 במרץ 2027.</p>
<p class="he"><strong>3.2 אופציה להארכה:</strong> לשוכר תהיה אופציה להאריך את תקופת השכירות בשנה נוספת, בכפוף למסירת הודעה בכתב לבעל הדירה לא יאוחר מ-60 (שישים) ימים לפני תום התקופה הבסיסית.</p>
<p class="he"><strong>3.3 הגבלת עלייה בדמי שכירות:</strong> דמי השכירות בתקופת האופציה לא יעלו על 10% (עשרה אחוזים) מעל דמי השכירות הבסיסיים הקבועים בסעיף 4.1, כלומר לא יעלו על <strong>10,450 ש"ח לחודש</strong>.</p>

<hr>

<div class="section-title he">4. דמי השכירות</div>
<p class="he"><strong>4.1</strong> דמי שכירות: <strong>9,500 ש"ח (תשעת אלפים וחמש מאות שקלים חדשים) לחודש</strong>.</p>
<p class="he"><strong>4.2</strong> ישולמו מראש ב-1 לכל חודש לחשבון בנק שיציין בעל הדירה.</p>
<p class="he"><strong>4.3</strong> רק קבלת הכסף בפועל בחשבון בעל הדירה תחשב כתשלום.</p>
<p class="he"><strong>4.4</strong> השוכר ישלם דמי שכירות אף אם לא עשה שימוש בדירה.</p>

<hr>

<div class="section-title he">5. מיסים ותשלומים שוטפים</div>
<p class="he"><strong>5.1</strong> השוכר ישא ב: חשמל, מים, ארנונה, גז, ועד בית שוטף.</p>
<p class="he"><strong>5.2</strong> תוך 30 ימים מחתימת החוזה, יעביר השוכר את החשבונות על שמו ויציג אסמכתא לבעל הדירה.</p>
<p class="he"><strong>5.3</strong> בעל הדירה ישא בכל מיסי ואגרות בעל הדירה כפי שחלים על פי דין, ובתשלומים לתחזוקת הבניין החריגים מהוועד השוטף.</p>

<hr>

<div class="section-title he">6. תיקונים ושמירה על הדירה</div>
<p class="he"><strong>6.1</strong> השוכר ישמור על הדירה במצבה כפי שקיבלה, בכפוף לבלאי סביר.</p>
<p class="he"><strong>6.2</strong> בעל הדירה יתקן על חשבונו כל קלקול מבלאי סביר (חשמל, אינסטלציה, מים, דוד, מזגנים, קירות, חלונות, דלתות) תוך 30 ימים מהודעת השוכר.</p>
<p class="he"><strong>6.3</strong> תקלה דחופה שאינה מאפשרת מגורים — תתוקן תוך 3 ימים.</p>
<p class="he"><strong>6.4</strong> נזק כתוצאה משימוש לא סביר של השוכר — יתוקן על חשבון השוכר.</p>
<p class="he"><strong>6.5</strong> השוכר מתחייב לא להחזיק בעלי חיים ללא הסכמה מפורשת בכתב של בעל הדירה.</p>

<hr>

<div class="section-title he">7. שינויים בדירה</div>
<p class="he"><strong>7.1</strong> השוכר לא יבצע שינויים, תוספות או הריסות ללא אישור מראש ובכתב של בעל הדירה.</p>
<p class="he"><strong>7.2</strong> שינויים שבוצעו שלא כדין — בעל הדירה יוכל לדרוש החזרת המצב לקדמותו, או לאפשרם ולהפכם לרכושו ללא תמורה.</p>

<hr>

<div class="section-title he">8. ביטוח</div>
<p class="he"><strong>8.1</strong> בעל הדירה יערוך ביטוח מבנה לכל תקופת השכירות.</p>
<p class="he"><strong>8.2</strong> השוכר אחראי לביטוח תכולתו האישית.</p>

<hr>

<div class="section-title he">9. אחריות לנזקים כלפי צדדים שלישיים</div>
<p class="he"><strong>9.1</strong> השוכר אחראי לכל נזק שייגרם לצד שלישי עקב שימושו בדירה.</p>
<p class="he"><strong>9.2</strong> אחריות בעל הדירה מוגבלת למפגעים שהיו ידועים לו מראש.</p>

<hr>

<div class="section-title he">10. העברת זכות השכירות</div>
<p class="he">זכות השכירות הינה אישית. השוכר מתחייב שלא להעביר, לשעבד או למסור את זכויותיו לאחר.</p>

<hr>

<div class="section-title he">11. החזרת הדירה</div>
<p class="he"><strong>11.1</strong> בתום תקופת השכירות, יחזיר השוכר את הדירה לאחר צביעה ע"י צבעי מקצועי, פנויה מכל אדם וחפץ, במצב כפי שקיבלה (בכפוף לבלאי סביר).</p>
<p class="he"><strong>11.2</strong> פיצוי מוסכם לאיחור בפינוי: 400 ₪ ליום, ללא צורך בהוכחת נזק.</p>

<hr>

<div class="section-title he">12. הפרת החוזה</div>
<p class="he"><strong>הפרות יסודיות כוללות:</strong> עיכוב בתשלום שכר דירה; אי-פינוי; החזקת בעלי חיים ללא אישור; גרימת נזק בלתי מידתי.</p>
<p class="he">בהפרה יסודית שלא תוקנה תוך 7 ימים מדרישה בכתב — בעל הדירה רשאי לבטל החוזה ולדרוש פינוי מיידי.</p>

<hr>

<div class="section-title he">13. בטחונות</div>
<p class="he"><strong>13.1 פיקדון:</strong> השוכר יפקיד במעמד חתימת חוזה זה פיקדון כספי או ערבות בנקאית אוטונומית בסך <strong>19,000 ש"ח (תשעה-עשר אלף שקלים חדשים)</strong> בידי בעל הדירה, בתוקף לכל תקופת השכירות ו-30 יום לאחריה.</p>
<p class="he"><strong>13.2</strong> בעל הדירה רשאי לממש את הפיקדון בהפרה יסודית, בכפוף להתראה של 14 יום בכתב.</p>
<p class="he"><strong>13.3</strong> הפיקדון יוחזר לשוכר תוך יום עסקים אחד ממועד הפינוי, בכפוף להמצאת אישורי תשלומים ובדיקת מצב הדירה.</p>
<p class="he"><strong>13.4</strong> הפיקדון יוחזק ללא ריבית.</p>

<hr>

<div class="section-title he">14. אי-תחולת דיני הגנת הדייר</div>
<p class="he">השוכר מצהיר כי ידוע לו שהדירה פנויה מכל דייר מוגן ולכן לא יחולו עליה הוראות חוק הגנת הדייר (נוסח משולב) תשל"ב–1972. השוכר מאשר כי לא שילם דמי מפתח ולא יהיה זכאי להם.</p>

<hr>

<div class="section-title he">15. הוראות כלליות</div>
<p class="he"><strong>15.1</strong> חוזה זה מהווה את מלוא ההסכמה בין הצדדים ומחליף כל הסכמה קודמת.</p>
<p class="he"><strong>15.2</strong> כל שינוי ייעשה בכתב ובחתימת שני הצדדים.</p>
<p class="he"><strong>15.3</strong> סמכות שיפוט: בתי המשפט בתל אביב-יפו.</p>

<hr>

<div class="signatures" style="direction:rtl;">
  <h2 class="he">חתימות</h2>
  <table style="width:100%; margin-top:40px; direction:rtl;">
    <tr>
      <td style="width:45%; text-align:center; border-top:1px solid #333; padding-top:10px;">
        <p class="he"><strong>בעל הדירה: יהודה גולדנר</strong></p>
        <p class="he">ת.ז. 039299540</p>
      </td>
      <td style="width:10%;"></td>
      <td style="width:45%; text-align:center; border-top:1px solid #333; padding-top:10px;">
        <p class="he"><strong>השוכר: אוון בלנד אלברט</strong></p>
        <p class="he">ת.ז. 3 2861604 0</p>
      </td>
    </tr>
  </table>
</div>

<br><br>

<!-- ══════════════════════════ ENGLISH VERSION ═════════════════════════ -->

<div class="lang-separator">
  ════════════════════════════════════════<br>
  ENGLISH TRANSLATION<br>
  ════════════════════════════════════════
</div>

<div class="supremacy-box">
  <h3>⚠ LANGUAGE SUPREMACY CLAUSE ⚠</h3>
  <p class="en">This English translation is provided as a courtesy for parties whose primary language is English.
  The parties explicitly acknowledge that the <strong>Hebrew version</strong> of this Agreement is the definitive,
  legally binding version. In the event of any ambiguity, discrepancy, or difference in meaning between the
  Hebrew and English versions — whether arising from translation limitations, linguistic nuance, cultural context,
  or any other reason — the meaning and interpretation of the <strong>HEBREW VERSION shall prevail in all
  circumstances without exception</strong>.</p>
</div>

<div style="text-align:center;">
  <h1 class="en" style="text-align:center;">TENANCY AGREEMENT</h1>
  <p class="en" style="text-align:center;">Executed and signed in Tel Aviv-Jaffa, on Monday, March 2, 2026</p>
</div>

<hr>

<p class="en"><strong>BETWEEN</strong></p>
<p class="en">Yehuda Goldner, ID No. 039299540, 7 Bnei Geulim St., Kfar Yedidya</p>
<p class="en">Acting also on behalf of Yakir Goldner, ID No. 039299557</p>
<p class="en"><strong>(hereinafter: "Landlord") — First Party</strong></p>

<p class="en"><strong>AND</strong></p>
<p class="en">Owen Bland Albert, ID No. 3 2861604 0</p>
<p class="en"><strong>(hereinafter: "Tenant") — Second Party</strong></p>

<hr>

<h2 class="en">PREAMBLE</h2>
<p class="en">The Landlord is the registered owner of a 3-room apartment with its appurtenances and parking, at 158 Begin St., Tel Aviv-Jaffa (hereinafter: "the Apartment"). The Landlord wishes to lease the Apartment to the Tenant, and the Tenant wishes to lease the Apartment as an unprotected tenancy, subject to the terms set out herein.</p>

<hr>

<div class="section-title en">1. DECLARATIONS</div>
<p class="en"><strong>1.1 Landlord declares:</strong> No conflicting third-party rights exist; Apartment is fit for habitation and will be delivered vacant (except contents listed in Appendix A); no knowledge of TAMA 38 works during the tenancy period.</p>
<p class="en"><strong>1.2 Tenant declares:</strong> Apartment has been inspected and accepted as-is, subject to defects noted in the Condition Protocol (Appendix B). Tenant has signed the Protocol upon key handover.</p>

<hr>

<div class="section-title en">2. PURPOSE</div>
<p class="en">The Apartment shall be used for residential purposes only.</p>

<hr>

<div class="section-title en">3. TENANCY PERIOD & RENEWAL OPTION</div>
<p class="en"><strong>3.1 Basic Period:</strong> 12 (twelve) months, commencing March 2, 2026 and ending March 2, 2027.</p>
<p class="en"><strong>3.2 Renewal Option:</strong> Tenant shall have the option to extend the tenancy for one (1) additional year, provided written notice is given to Landlord no later than 60 (sixty) days before expiry of the basic period.</p>
<p class="en"><strong>3.3 Rent Cap on Option Period:</strong> Monthly rent during the option period shall not exceed <strong>10% (ten percent)</strong> above the base rent in Section 4.1, i.e., shall not exceed <strong>NIS 10,450 per month</strong>. Landlord explicitly waives the right to increase rent beyond this cap during the option period.</p>

<hr>

<div class="section-title en">4. RENT</div>
<p class="en"><strong>4.1</strong> Monthly Rent: <strong>NIS 9,500 (Nine Thousand Five Hundred New Israeli Shekels)</strong>.</p>
<p class="en"><strong>4.2</strong> Payable in advance on the 1st of each calendar month, to the Landlord's designated bank account.</p>
<p class="en"><strong>4.3</strong> Payment is deemed received only upon actual credit to Landlord's account.</p>
<p class="en"><strong>4.4</strong> Rent is due whether or not Tenant occupies the Apartment.</p>

<hr>

<div class="section-title en">5. TAXES & ONGOING PAYMENTS</div>
<p class="en"><strong>5.1</strong> Tenant shall bear: electricity, water, municipal property tax (arnona), gas, and ongoing building maintenance fees (va'ad bayit).</p>
<p class="en"><strong>5.2</strong> Within 30 days of signing, Tenant shall transfer accounts to his name and provide evidence to Landlord.</p>
<p class="en"><strong>5.3</strong> Landlord shall bear: all statutory taxes, levies, and fees applicable to property owners, and extraordinary building maintenance beyond routine var''ad fees.</p>

<hr>

<div class="section-title en">6. MAINTENANCE & REPAIRS</div>
<p class="en"><strong>6.1</strong> Tenant shall maintain the Apartment in the condition received, subject to fair wear and tear.</p>
<p class="en"><strong>6.2</strong> Landlord shall repair (at Landlord's expense) defects from fair wear and tear within 30 days of written notice.</p>
<p class="en"><strong>6.3</strong> Urgent defects preventing reasonable habitation shall be repaired within 3 days.</p>
<p class="en"><strong>6.4</strong> Damage caused by Tenant's unreasonable use or negligence shall be repaired at Tenant's expense.</p>
<p class="en"><strong>6.5</strong> Pets are prohibited without Landlord's prior written consent.</p>

<hr>

<div class="section-title en">7. ALTERATIONS</div>
<p class="en"><strong>7.1</strong> Tenant shall not make alterations, additions, or demolitions without prior written approval from Landlord.</p>
<p class="en"><strong>7.2</strong> Unauthorized alterations: Landlord may demand restoration, or retain improvements as Landlord's property without compensation.</p>

<hr>

<div class="section-title en">8. INSURANCE</div>
<p class="en"><strong>8.1</strong> Landlord shall maintain building/structure insurance throughout the tenancy.</p>
<p class="en"><strong>8.2</strong> Tenant is responsible for insuring personal contents.</p>

<hr>

<div class="section-title en">9. LIABILITY TO THIRD PARTIES</div>
<p class="en"><strong>9.1</strong> Tenant is liable for all damage to third parties arising from Tenant's use of the Apartment.</p>
<p class="en"><strong>9.2</strong> Landlord's liability is limited to defects known to Landlord prior to the tenancy commencement.</p>

<hr>

<div class="section-title en">10. ASSIGNMENT</div>
<p class="en">The tenancy right is personal. Tenant shall not assign, pledge, or sublet without written consent.</p>

<hr>

<div class="section-title en">11. RETURN OF APARTMENT</div>
<p class="en"><strong>11.1</strong> Upon expiry, Tenant shall return the Apartment freshly painted by a professional painter, vacant, and in the condition received (subject to fair wear and tear).</p>
<p class="en"><strong>11.2</strong> Liquidated damages for late vacation: NIS 400 per day, payable without proof of actual damage.</p>

<hr>

<div class="section-title en">12. BREACH</div>
<p class="en"><strong>Material breaches include:</strong> delayed rent payment; failure to vacate; keeping pets without consent; disproportionate damage to the property.</p>
<p class="en">An uncured material breach (7 days after written notice): Landlord may terminate Agreement and demand immediate vacation.</p>

<hr>

<div class="section-title en">13. SECURITY DEPOSIT</div>
<p class="en"><strong>13.1</strong> Upon signing, Tenant shall deposit <strong>NIS 19,000 (Nineteen Thousand New Israeli Shekels)</strong> as a cash deposit or autonomous bank guarantee, valid throughout the tenancy and for 30 days thereafter.</p>
<p class="en"><strong>13.2</strong> Landlord may draw on the deposit upon material breach, subject to 14 days' prior written notice.</p>
<p class="en"><strong>13.3</strong> Deposit shall be returned within one business day of vacation, provided all accounts are settled and Apartment is in acceptable condition.</p>
<p class="en"><strong>13.4</strong> Deposit is held without interest.</p>

<hr>

<div class="section-title en">14. UNPROTECTED TENANCY</div>
<p class="en">Tenant acknowledges this is an unprotected tenancy and the provisions of the Tenants' Protection Law (Consolidated Version) 5732-1972 shall not apply. No key money has been paid and Tenant waives all related rights.</p>

<hr>

<div class="section-title en">15. GENERAL PROVISIONS</div>
<p class="en"><strong>15.1</strong> This Agreement constitutes the entire agreement between the parties and supersedes all prior agreements.</p>
<p class="en"><strong>15.2</strong> Amendments shall be in writing and signed by both parties.</p>
<p class="en"><strong>15.3</strong> Governing law: Israeli law. Jurisdiction: Courts of Tel Aviv-Jaffa.</p>

<hr>

<div class="signatures">
  <h2 class="en">SIGNATURES</h2>
  <table style="width:100%; margin-top:40px;">
    <tr>
      <td style="width:45%; text-align:center; border-top:1px solid #333; padding-top:10px;">
        <p class="en"><strong>Landlord: Yehuda Goldner</strong></p>
        <p class="en">ID No. 039299540</p>
      </td>
      <td style="width:10%;"></td>
      <td style="width:45%; text-align:center; border-top:1px solid #333; padding-top:10px;">
        <p class="en"><strong>Tenant: Owen Bland Albert</strong></p>
        <p class="en">ID No. 3 2861604 0</p>
      </td>
    </tr>
  </table>
</div>

</body>
</html>`;

const outPath = String.raw`C:\Users\goldn\Desktop\חוזה שכירות - אוון אלברט 2026.html`;
writeFileSync(outPath, html, "utf8");
console.log("Created:", outPath);
