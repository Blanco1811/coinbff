-- AlterTable
ALTER TABLE `Donation` ADD COLUMN `failureReason` VARCHAR(191) NULL,
    ADD COLUMN `nedarimCallback` VARCHAR(191) NULL,
    ADD COLUMN `transactionId` VARCHAR(191) NULL;
