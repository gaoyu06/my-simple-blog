CREATE TABLE "ArticleRead" (
    "key" TEXT PRIMARY KEY,
    "expiresAt" TIMESTAMP(3) NOT NULL
);
CREATE INDEX "ArticleRead_expiresAt_idx" ON "ArticleRead" ("expiresAt");
