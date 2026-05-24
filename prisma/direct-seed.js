import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL || "postgresql://neondb_owner:npg_XVkO6YgNLyG2@ep-lucky-flower-aqzv90tf.c-8.us-east-1.aws.neon.tech/neondb?sslmode=require"
    },
  },
});

async function run() {
  console.log('🚀 Forcing database connection...');
  
  try {
    const services = ['Service 1', 'Service 2', 'Service 3'];
    console.log('📥 Inserting services...');
    for (const name of services) {
      await prisma.service.upsert({
        where: { name },
        update: {},
        create: { name }
      });
    }

    console.log('📥 Inserting 8 providers...');
    for (let i = 1; i <= 8; i++) {
      await prisma.provider.upsert({
        where: { id: i },
        update: {},
        create: {
          id: i,
          name: `Provider ${i}`,
          monthlyQuota: 10,
          leadsReceived: 0
        }
      });
    }

    console.log('🔥 SUCCESS: Database populated perfectly!');
  } catch (error) {
    console.error('❌ Direct injection failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

run();