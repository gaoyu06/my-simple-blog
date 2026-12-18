CREATE TABLE "SiteVisitor" ("id" UUID PRIMARY KEY);
CREATE TABLE "SiteStats" (
    "id" INTEGER PRIMARY KEY,
    "visits" INTEGER NOT NULL DEFAULT 0,
    "visitors" INTEGER NOT NULL DEFAULT 0
);
INSERT INTO "SiteStats" ("id") VALUES (1);

UPDATE "NavItem" SET "label" = '作品集'
WHERE "href" = '/works' AND "parentId" IS NULL;

INSERT INTO "NavItem" ("id", "label", "href", "position")
SELECT 'nav' || md5(random()::text), '作品集', '/works', 4
WHERE EXISTS (SELECT 1 FROM "Page" WHERE "slug" = 'works' AND "published")
  AND NOT EXISTS (SELECT 1 FROM "NavItem" WHERE "href" = '/works' AND "parentId" IS NULL);
