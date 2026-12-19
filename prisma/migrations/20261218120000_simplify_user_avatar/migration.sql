-- Built-in avatars become an enum, so the database rejects unknown keys.
CREATE TYPE "AvatarKey" AS ENUM ('reader', 'felix', 'aneka', 'milo', 'luna', 'oliver', 'sofia', 'leo', 'maya', 'nico', 'iris', 'theo');
ALTER TABLE "User" ALTER COLUMN "avatarKey" TYPE "AvatarKey" USING "avatarKey"::"AvatarKey";

-- The uploaded picture's storage id is derived from the user id, so only its URL is stored.
ALTER TABLE "User" RENAME COLUMN "uploadedAvatarUrl" TO "avatarUrl";
ALTER TABLE "User" DROP COLUMN "uploadedAvatarPublicId";

-- A user has at most one avatar: a built-in key or an uploaded picture.
ALTER TABLE "User" ADD CONSTRAINT "User_single_avatar_check" CHECK ("avatarKey" IS NULL OR "avatarUrl" IS NULL);
