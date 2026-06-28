

CREATE TABLE IF NOT EXISTS "_prisma_migrations" (
    "id"                    TEXT PRIMARY KEY NOT NULL,
    "checksum"              TEXT NOT NULL,
    "finished_at"           DATETIME(3),
    "migration_name"        TEXT NOT NULL,
    "logs"                  TEXT,
    "rolled_back_at"        DATETIME(3),
    "started_at"            DATETIME(3)(3) NOT NULL DEFAULT NOW(3),
    "applied_steps_count"   INT UNSIGNED NOT NULL DEFAULT 0
);
INSERT INTO _prisma_migrations VALUES('ee71e48f-e748-45a0-bbe6-fbce9f693a00','fc5bddf9cee3536ecab6db47ecff469f6194bd4102a704def1a9330f351ad56d',1745586578530,'20250425130938_init',NULL,NULL,1745586578500,1);
INSERT INTO _prisma_migrations VALUES('e4f42a41-f576-4eee-8d67-03fa070a1b25','a25ce98975c76a36603c898305024e2d7783b954b7363690ae08884e6bd7911f',1746101064991,'20250501120424_add_campaign_models',NULL,NULL,1746101064944,1);
CREATE TABLE IF NOT EXISTS "User" (
    "id" VARCHAR(191) NOT NULL PRIMARY KEY,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "password" TEXT NOT NULL,
    "createdAt" DATETIME(3)(3) NOT NULL DEFAULT NOW(3),
    "updatedAt" DATETIME(3)(3) NOT NULL
);
INSERT INTO User VALUES('cm9wt9xl60000vuy82hu1i1gn','יהודה','גולדנר','goldnery@gmail.com','0545300249','ab55f87f00cb839e31c26e2ab169230c07fc37fc5ee38a60a3c10a42c27238a0',1745586741066,1745586741066);
CREATE TABLE IF NOT EXISTS "Campaign" (
    "id" VARCHAR(191) NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "shortDescription" TEXT NOT NULL,
    "longDescription" TEXT NOT NULL,
    "financialGoal" DECIMAL(10,2) NOT NULL,
    "startDate" DATETIME(3)(3) NOT NULL,
    "endDate" DATETIME(3)(3) NOT NULL,
    "autoCompleteOnGoal" BOOLEAN NOT NULL DEFAULT false,
    "mainImage" TEXT NOT NULL,
    "imageGallery" TEXT,
    "videoUrl" TEXT,
    "colorPalette" TEXT,
    "interfaceDescription" TEXT,
    "creatorId" TEXT NOT NULL,
    "isRegisteredCharity" BOOLEAN NOT NULL DEFAULT false,
    "allowDonorMessages" BOOLEAN NOT NULL DEFAULT true,
    "allowAnonymousDonations" BOOLEAN NOT NULL DEFAULT true,
    "showDonationsPublicly" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME(3)(3) NOT NULL DEFAULT NOW(3),
    "updatedAt" DATETIME(3)(3) NOT NULL,
    CONSTRAINT "Campaign_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO Campaign VALUES('cma5oju4g0001vugsmkm8wf9o','עזרה לילדים נזקקים','עזרה לילדים נזקקים במזון, ביגוד וציוד לבית הספר','מטרת הקמפיין היא לגייס כספים לעזור לילדים ממשפחות נזקקות לקבל את הציוד הבסיסי שהם צריכים לחיי היום יום ולבית הספר. הכסף יוקדש לרכישת מזון, ביגוד, ציוד לבית הספר ועוד.',50000.0,1746057600000,1748649600000,1,'/uploads/9991b83a-bd9b-40dc-8b7d-527ae8d9f3a7.jpg','["https://example.com/images/gallery1.jpg","https://example.com/images/gallery2.jpg"]','https://www.youtube.com/watch?v=example','{"primary":"#3498db","secondary":"#2ecc71","accent":"#e74c3c"}','ממשק פשוט עם כפתורים עגולים ועיצוב נקי','cm9wt9xl60000vuy82hu1i1gn',1,1,1,1,1746123000631,1746264463087);
INSERT INTO Campaign VALUES('cma5oju5j0004vugsvdkdyh7t','תמיכה בניצולי שואה','עזרה לניצולי שואה קשישים בקהילה','קמפיין זה מיועד לגיוס כספים לעזרה לניצולי שואה קשישים בקהילה. הכסף ישמש למימון ארוחות חמות, טיפול רפואי, ומוצרים נחוצים אחרים.',75000.0,1746057600000,1751241600000,0,'/uploads/d1ecc9fb-ddf4-4274-90f4-787ab14222bd.jpg',NULL,'https://youtu.be/b1dSoL8BWBw?si=ELJlajvVTVylNge6',replace('{\n  "primary": "#0f850c",\n  "secondary": "#62e860",\n  "accent": "#c5bef6",\n  "background": "#61132d",\n  "text": "#78e68d"\n}','\n',char(10)),NULL,'cm9wt9xl60000vuy82hu1i1gn',0,1,1,1,1746123000679,1746268177143);
INSERT INTO Campaign VALUES('cma5oju6f0008vugs7zpfr8vi','שיפוץ מרכז קהילתי','גיוס לשיפוץ מרכז קהילתי בשכונה','המרכז הקהילתי שלנו זקוק לשיפוץ דחוף. אנו מבקשים את עזרתכם במימון חומרי בניין, ריהוט חדש ושיפוץ התשתיות.',200000.0,1744761600000,1752537600000,0,'/uploads/58c66170-87d1-47f1-a277-27ea9958acc6.jpg','["https://example.com/images/center1.jpg","https://example.com/images/center2.jpg"]',NULL,NULL,NULL,'cm9wt9xl60000vuy82hu1i1gn',1,1,1,1,1746123000711,1746264438819);
INSERT INTO Campaign VALUES('cma5oju6v000bvugsghvam07x','מימון ציוד לימודי לסטודנטים','עזרה לסטודנטים ממשפחות מעוטות יכולת','מטרת הקמפיין היא לעזור לסטודנטים ממשפחות מעוטות יכולת לרכוש ציוד לימודי כגון מחשבים, ספרים, וציוד אחר הנדרש ללימודים.',80000.0,1746057600000,1753833600000,0,'/uploads/686e40bc-4b1b-4083-a5f0-5b0de5583f27.jpg',NULL,'https://youtu.be/b1dSoL8BWBw?si=ELJlajvVTVylNge6',NULL,NULL,'cm9wt9xl60000vuy82hu1i1gn',0,1,0,1,1746123000727,1746267353569);
CREATE TABLE IF NOT EXISTS "CharityInfo" (
    "id" VARCHAR(191) NOT NULL PRIMARY KEY,
    "campaignId" TEXT NOT NULL,
    "charityName" TEXT NOT NULL,
    "charityNumber" TEXT NOT NULL,
    "managementApprovalDocument" TEXT NOT NULL,
    "createdAt" DATETIME(3)(3) NOT NULL DEFAULT NOW(3),
    "updatedAt" DATETIME(3)(3) NOT NULL,
    CONSTRAINT "CharityInfo_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO CharityInfo VALUES('cma5oju4h0002vugsuzeh2f2p','cma5oju4g0001vugsmkm8wf9o','עמותת עזרה לילד','580123456','https://example.com/documents/approval.pdf',1746123000631,1746123000631);
INSERT INTO CharityInfo VALUES('cma5oju6f0009vugsamkw894y','cma5oju6f0008vugs7zpfr8vi','עמותת פיתוח קהילתי','580654321','https://example.com/documents/community-approval.pdf',1746123000711,1746123000711);
CREATE TABLE IF NOT EXISTS "Donation" (
    "id" VARCHAR(191) NOT NULL PRIMARY KEY,
    "campaignId" TEXT NOT NULL,
    "donorId" TEXT,
    "amount" DECIMAL(10,2) NOT NULL,
    "isAnonymous" BOOLEAN NOT NULL DEFAULT false,
    "message" TEXT,
    "donorName" TEXT,
    "donorEmail" TEXT,
    "donorPhone" TEXT,
    "paymentStatus" TEXT NOT NULL,
    "paymentMethod" TEXT,
    "paymentReference" TEXT,
    "createdAt" DATETIME(3)(3) NOT NULL DEFAULT NOW(3),
    "updatedAt" DATETIME(3)(3) NOT NULL,
    CONSTRAINT "Donation_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Donation_donorId_fkey" FOREIGN KEY ("donorId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO Donation VALUES('cma5oju7c000dvugsg3edxmrf','cma5oju4g0001vugsmkm8wf9o',NULL,250.0,1,'בהצלחה בקמפיין!','תורם אנונימי','anonymous@example.com',NULL,'completed','credit_card','pay_et74kmswyue',1746123000744,1746123000744);
INSERT INTO Donation VALUES('cma5oju7s000fvugsidmoo57n','cma5oju4g0001vugsmkm8wf9o','cm9wt9xl60000vuy82hu1i1gn',500.0,0,'קמפיין חשוב מאוד. אני שמח לתרום!',NULL,NULL,NULL,'completed','credit_card','pay_hij9a3wua0t',1746123000760,1746123000760);
INSERT INTO Donation VALUES('cma5oju8g000hvugs5wi785uk','cma5oju5j0004vugsvdkdyh7t',NULL,250.0,1,'בהצלחה בקמפיין!','תורם אנונימי','anonymous@example.com',NULL,'completed','credit_card','pay_qwfhijneww',1746123000784,1746123000784);
INSERT INTO Donation VALUES('cma5oju8v000jvugsh6yi59mm','cma5oju5j0004vugsvdkdyh7t','cm9wt9xl60000vuy82hu1i1gn',500.0,0,'קמפיין חשוב מאוד. אני שמח לתרום!',NULL,NULL,NULL,'completed','credit_card','pay_8555ovvsyd',1746123000799,1746123000799);
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "CharityInfo_campaignId_key" ON "CharityInfo"("campaignId");

