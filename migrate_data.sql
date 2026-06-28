-- MySQL Data Migration from SQLite
SET foreign_key_checks = 0;

-- Insert User data
INSERT INTO `User` (`id`, `firstName`, `lastName`, `email`, `phone`, `password`, `createdAt`, `updatedAt`, `isFundation`) VALUES 
('cm9wt9xl60000vuy82hu1i1gn', 'יהודה', 'גולדנר', 'goldnery@gmail.com', '0545300249', 'ab55f87f00cb839e31c26e2ab169230c07fc37fc5ee38a60a3c10a42c27238a0', FROM_UNIXTIME(1745586741066/1000), FROM_UNIXTIME(1745586741066/1000), false);

-- Insert Campaign data
INSERT INTO `Campaign` (`id`, `name`, `shortDescription`, `longDescription`, `financialGoal`, `startDate`, `endDate`, `autoCompleteOnGoal`, `mainImage`, `imageGallery`, `videoUrl`, `colorPalette`, `interfaceDescription`, `creatorId`, `isRegisteredCharity`, `allowDonorMessages`, `allowAnonymousDonations`, `showDonationsPublicly`, `promotedToHome`, `paymentUrl`, `createdAt`, `updatedAt`) VALUES 
('cma5oju4g0001vugsmkm8wf9o', 'עזרה לילדים נזקקים', 'עזרה לילדים נזקקים במזון, ביגוד וציוד לבית הספר', 'מטרת הקמפיין היא לגייס כספים לעזור לילדים ממשפחות נזקקות לקבל את הציוד הבסיסי שהם צריכים לחיי היום יום ולבית הספר. הכסף יוקדש לרכישת מזון, ביגוד, ציוד לבית הספר ועוד.', 50000.00, FROM_UNIXTIME(1746057600000/1000), FROM_UNIXTIME(1748649600000/1000), true, '/uploads/9991b83a-bd9b-40dc-8b7d-527ae8d9f3a7.jpg', '["https://example.com/images/gallery1.jpg","https://example.com/images/gallery2.jpg"]', 'https://www.youtube.com/watch?v=example', '{"primary":"#3498db","secondary":"#2ecc71","accent":"#e74c3c"}', 'ממשק פשוט עם כפתורים עגולים ועיצוב נקי', 'cm9wt9xl60000vuy82hu1i1gn', true, true, true, true, false, NULL, FROM_UNIXTIME(1746123000631/1000), FROM_UNIXTIME(1746264463087/1000)),

('cma5oju5j0004vugsvdkdyh7t', 'תמיכה בניצולי שואה', 'עזרה לניצולי שואה קשישים בקהילה', 'קמפיין זה מיועד לגיוס כספים לעזרה לניצולי שואה קשישים בקהילה. הכסף ישמש למימון ארוחות חמות, טיפול רפואי, ומוצרים נחוצים אחרים.', 75000.00, FROM_UNIXTIME(1746057600000/1000), FROM_UNIXTIME(1751241600000/1000), false, '/uploads/d1ecc9fb-ddf4-4274-90f4-787ab14222bd.jpg', NULL, 'https://youtu.be/b1dSoL8BWBw?si=ELJlajvVTVylNge6', '{\n  "primary": "#0f850c",\n  "secondary": "#62e860",\n  "accent": "#c5bef6",\n  "background": "#61132d",\n  "text": "#78e68d"\n}', NULL, 'cm9wt9xl60000vuy82hu1i1gn', false, true, true, true, false, NULL, FROM_UNIXTIME(1746123000679/1000), FROM_UNIXTIME(1746268177143/1000)),

('cma5oju6f0008vugs7zpfr8vi', 'שיפוץ מרכז קהילתי', 'גיוס לשיפוץ מרכז קהילתי בשכונה', 'המרכז הקהילתי שלנו זקוק לשיפוץ דחוף. אנו מבקשים את עזרתכם במימון חומרי בניין, ריהוט חדש ושיפוץ התשתיות.', 200000.00, FROM_UNIXTIME(1744761600000/1000), FROM_UNIXTIME(1752537600000/1000), false, '/uploads/58c66170-87d1-47f1-a277-27ea9958acc6.jpg', '["https://example.com/images/center1.jpg","https://example.com/images/center2.jpg"]', NULL, NULL, NULL, 'cm9wt9xl60000vuy82hu1i1gn', true, true, true, true, false, NULL, FROM_UNIXTIME(1746123000711/1000), FROM_UNIXTIME(1746264438819/1000)),

('cma5oju6v000bvugsghvam07x', 'מימון ציוד לימודי לסטודנטים', 'עזרה לסטודנטים ממשפחות מעוטות יכולת', 'מטרת הקמפיין היא לעזור לסטודנטים ממשפחות מעוטות יכולת לרכוש ציוד לימודי כגון מחשבים, ספרים, וציוד אחר הנדרש ללימודים.', 80000.00, FROM_UNIXTIME(1746057600000/1000), FROM_UNIXTIME(1753833600000/1000), false, '/uploads/686e40bc-4b1b-4083-a5f0-5b0de5583f27.jpg', NULL, 'https://youtu.be/b1dSoL8BWBw?si=ELJlajvVTVylNge6', NULL, NULL, 'cm9wt9xl60000vuy82hu1i1gn', false, true, false, true, false, NULL, FROM_UNIXTIME(1746123000727/1000), FROM_UNIXTIME(1746267353569/1000));

-- Insert CharityInfo data
INSERT INTO `CharityInfo` (`id`, `campaignId`, `charityName`, `charityNumber`, `managementApprovalDocument`, `createdAt`, `updatedAt`) VALUES 
('cma5oju4h0002vugsuzeh2f2p', 'cma5oju4g0001vugsmkm8wf9o', 'עמותת עזרה לילד', '580123456', 'https://example.com/documents/approval.pdf', FROM_UNIXTIME(1746123000631/1000), FROM_UNIXTIME(1746123000631/1000)),
('cma5oju6f0009vugsamkw894y', 'cma5oju6f0008vugs7zpfr8vi', 'עמותת פיתוח קהילתי', '580654321', 'https://example.com/documents/community-approval.pdf', FROM_UNIXTIME(1746123000711/1000), FROM_UNIXTIME(1746123000711/1000));

-- Insert Donation data  
INSERT INTO `Donation` (`id`, `campaignId`, `donorId`, `amount`, `isAnonymous`, `message`, `donorName`, `donorEmail`, `donorPhone`, `paymentStatus`, `paymentMethod`, `paymentReference`, `createdAt`, `updatedAt`) VALUES 
('cma5oju7c000dvugsg3edxmrf', 'cma5oju4g0001vugsmkm8wf9o', NULL, 250.00, true, 'בהצלחה בקמפיין!', 'תורם אנונימי', 'anonymous@example.com', NULL, 'completed', 'credit_card', 'pay_et74kmswyue', FROM_UNIXTIME(1746123000744/1000), FROM_UNIXTIME(1746123000744/1000)),
('cma5oju7s000fvugsidmoo57n', 'cma5oju4g0001vugsmkm8wf9o', 'cm9wt9xl60000vuy82hu1i1gn', 500.00, false, 'קמפיין חשוב מאוד. אני שמח לתרום!', NULL, NULL, NULL, 'completed', 'credit_card', 'pay_hij9a3wua0t', FROM_UNIXTIME(1746123000760/1000), FROM_UNIXTIME(1746123000760/1000)),
('cma5oju8g000hvugs5wi785uk', 'cma5oju5j0004vugsvdkdyh7t', NULL, 250.00, true, 'בהצלחה בקמפיין!', 'תורם אנונימי', 'anonymous@example.com', NULL, 'completed', 'credit_card', 'pay_qwfhijneww', FROM_UNIXTIME(1746123000784/1000), FROM_UNIXTIME(1746123000784/1000)),
('cma5oju8v000jvugsh6yi59mm', 'cma5oju5j0004vugsvdkdyh7t', 'cm9wt9xl60000vuy82hu1i1gn', 500.00, false, 'קמפיין חשוב מאוד. אני שמח לתרום!', NULL, NULL, NULL, 'completed', 'credit_card', 'pay_8555ovvsyd', FROM_UNIXTIME(1746123000799/1000), FROM_UNIXTIME(1746123000799/1000));

SET foreign_key_checks = 1;