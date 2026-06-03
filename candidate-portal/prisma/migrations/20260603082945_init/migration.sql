-- CreateTable
CREATE TABLE "Candidate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "fullName" TEXT NOT NULL,
    "currentSalary" REAL NOT NULL,
    "currentCurrency" TEXT NOT NULL,
    "expectedSalary" REAL NOT NULL,
    "expectedCurrency" TEXT NOT NULL,
    "discipline" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "office" TEXT NOT NULL,
    "yearsOfExperience" INTEGER NOT NULL,
    "cvPath" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
