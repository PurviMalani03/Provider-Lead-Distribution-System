import pkg from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import 'dotenv/config';

const { PrismaClient } = pkg;

// Use the environment variable, falling back to your cloud connection string if it's missing
const connectionString = process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_XVkO6YgNLyG2@ep-lucky-flower-aqzv90tf.c-8.us-east-1.aws.neon.tech/neondb?sslmode=require';

const pool = new Pool({
  connectionString,
});

const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Starting database seeding automation...');

  // 1. Seed the 3 Mandatory Services
  const services = ['Service 1', 'Service 2', 'Service 3'];
  console.log('Synchronizing services table...');
  
  for (const serviceName of services) {
    await prisma.service.upsert({
      where: { name: serviceName },
      update: {}, 
      create: { name: serviceName },
    });
  }

  // 2. Seed the 8 Mandatory Providers
  console.log('Synchronizing providers table (IDs 1 through 8)...');
  for (let i = 1; i <= 8; i++) {
    await prisma.provider.upsert({
      where: { id: i },
      update: {}, 
      create: {
        id: i,
        name: `Provider ${i}`,
        monthlyQuota: 10,
        leadsReceived: 0,
      },
    });
  }

  console.log('✅ Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding runtime:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });