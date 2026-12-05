-- Ratings can now be half stars: store every book's average rounded to 1 decimal.
UPDATE "Book" AS b
SET "averageRating" = COALESCE(
    (SELECT ROUND(AVG(r."rating")::numeric, 1) FROM "Review" AS r WHERE r."bookId" = b."id"),
    0
);
