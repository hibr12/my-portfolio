import prisma from '../config/prisma.js';

// The existing database predates Prisma migrations. Add only the upload table;
// never reset, recreate, or modify any existing portfolio tables during deploys.
try {
  await prisma.$executeRaw`
    CREATE TABLE IF NOT EXISTS "stored_files" (
      "filename" VARCHAR(255) PRIMARY KEY,
      "data" BYTEA NOT NULL,
      "mime_type" VARCHAR(100) NOT NULL,
      "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `;
  console.log('Persistent upload storage is ready.');
} catch (error) {
  console.error('Upload storage setup failed:', error.code || error.name);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
