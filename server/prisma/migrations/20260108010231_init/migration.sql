/*
  Warnings:

  - You are about to drop the `ComplaintExpedition` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Incident` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `InvoiceExpedition` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Payment` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ServiceType` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Tour` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `TourExpedition` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `TrackingEvent` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the column `invoiceId` on the `Complaint` table. All the data in the column will be lost.
  - You are about to drop the column `serviceTypeId` on the `Complaint` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `Complaint` table. All the data in the column will be lost.
  - You are about to drop the column `serviceTypeId` on the `Expedition` table. All the data in the column will be lost.
  - You are about to drop the column `trackingNumber` on the `Expedition` table. All the data in the column will be lost.
  - You are about to drop the column `serviceTypeId` on the `Pricing` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `Vehicle` table. All the data in the column will be lost.
  - Added the required column `TypeService` to the `Expedition` table without a default value. This is not possible if the table is not empty.
  - Added the required column `driverid` to the `Expedition` table without a default value. This is not possible if the table is not empty.
  - Added the required column `expeditionid` to the `Invoice` table without a default value. This is not possible if the table is not empty.
  - Added the required column `TypeService` to the `Pricing` table without a default value. This is not possible if the table is not empty.
  - Added the required column `driverid` to the `Vehicle` table without a default value. This is not possible if the table is not empty.

*/
-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "ComplaintExpedition";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "Incident";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "InvoiceExpedition";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "Payment";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "ServiceType";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "Tour";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "TourExpedition";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "TrackingEvent";
PRAGMA foreign_keys=on;

-- CreateTable
CREATE TABLE "User" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "email" TEXT,
    "password" TEXT
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Complaint" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "clientId" INTEGER NOT NULL,
    "date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "subject" TEXT NOT NULL,
    CONSTRAINT "Complaint_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Complaint" ("clientId", "date", "id", "subject") SELECT "clientId", "date", "id", "subject" FROM "Complaint";
DROP TABLE "Complaint";
ALTER TABLE "new_Complaint" RENAME TO "Complaint";
CREATE TABLE "new_Expedition" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "clientId" INTEGER NOT NULL,
    "destinationId" INTEGER NOT NULL,
    "TypeService" TEXT NOT NULL,
    "driverid" INTEGER NOT NULL,
    "weight" REAL NOT NULL,
    "amountHT" REAL NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'CREATED',
    CONSTRAINT "Expedition_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Expedition_driverid_fkey" FOREIGN KEY ("driverid") REFERENCES "Driver" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Expedition_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "Destination" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Expedition" ("amountHT", "clientId", "createdAt", "destinationId", "id", "status", "weight") SELECT "amountHT", "clientId", "createdAt", "destinationId", "id", "status", "weight" FROM "Expedition";
DROP TABLE "Expedition";
ALTER TABLE "new_Expedition" RENAME TO "Expedition";
CREATE TABLE "new_Invoice" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "clientId" INTEGER NOT NULL,
    "date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expeditionid" INTEGER NOT NULL,
    "totalHT" REAL NOT NULL,
    "vatRate" REAL NOT NULL DEFAULT 0.19,
    "totalTTC" REAL NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    CONSTRAINT "Invoice_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Invoice_expeditionid_fkey" FOREIGN KEY ("expeditionid") REFERENCES "Expedition" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Invoice" ("clientId", "date", "id", "status", "totalHT", "totalTTC", "vatRate") SELECT "clientId", "date", "id", "status", "totalHT", "totalTTC", "vatRate" FROM "Invoice";
DROP TABLE "Invoice";
ALTER TABLE "new_Invoice" RENAME TO "Invoice";
CREATE TABLE "new_Pricing" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "destinationId" INTEGER NOT NULL,
    "TypeService" TEXT NOT NULL,
    "weightRate" REAL NOT NULL DEFAULT 0,
    CONSTRAINT "Pricing_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "Destination" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Pricing" ("destinationId", "id", "weightRate") SELECT "destinationId", "id", "weightRate" FROM "Pricing";
DROP TABLE "Pricing";
ALTER TABLE "new_Pricing" RENAME TO "Pricing";
CREATE TABLE "new_Vehicle" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "plateNumber" TEXT NOT NULL,
    "driverid" INTEGER NOT NULL,
    CONSTRAINT "Vehicle_driverid_fkey" FOREIGN KEY ("driverid") REFERENCES "Driver" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Vehicle" ("id", "plateNumber") SELECT "id", "plateNumber" FROM "Vehicle";
DROP TABLE "Vehicle";
ALTER TABLE "new_Vehicle" RENAME TO "Vehicle";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
