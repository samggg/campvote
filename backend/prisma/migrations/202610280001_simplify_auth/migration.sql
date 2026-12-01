BEGIN;
ALTER TABLE "Session" DROP CONSTRAINT "Session_identity";
ALTER TABLE "Session" DROP COLUMN "deviceId";
ALTER TABLE "Vote" DROP COLUMN "deviceId";
DROP TABLE "AuthChallenge";
DROP TABLE "AuthorizedDevice";
DROP TABLE "AuthLog";
DROP TABLE "AuditLog";
ALTER TABLE "Administrator" DROP COLUMN "mfaSecret", DROP COLUMN "mfaPending", DROP COLUMN "mfaLastStep";
ALTER TABLE "User" DROP COLUMN "pinHash";
ALTER TABLE "QrCredential" DROP COLUMN "lastUsedAt";
ALTER TABLE "Session" ADD CONSTRAINT "Session_identity" CHECK (
  ("administratorId" IS NOT NULL AND "userId" IS NULL AND "credentialId" IS NULL)
  OR ("administratorId" IS NULL AND "userId" IS NOT NULL AND "credentialId" IS NOT NULL)
);
-- Clear expired/obsolete authentication counters; active sessions and votes are preserved.
DELETE FROM "AuthRate";
COMMIT;
