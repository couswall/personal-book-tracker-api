-- Replace the Google ratings copied into "Book" with stats from our own reviews.
UPDATE "Book" AS b
SET
    "averageRating" = COALESCE(
        (SELECT AVG(r."rating") FROM "Review" AS r WHERE r."bookId" = b."id"),
        0
    ),
    "reviewCount" = (SELECT COUNT(*) FROM "Review" AS r WHERE r."bookId" = b."id");
