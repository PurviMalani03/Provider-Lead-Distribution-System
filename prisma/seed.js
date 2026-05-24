import pkg from '@prisma/client';
const { PrismaClient } = pkg;

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // 1. Seed the 3 Mandatory Services
  const services = ['Service 1', 'Service 2', 'Service 3'];
  console.log('Creating services...');
  
  for (const serviceName of services) {
    await prisma.service.upsert({
      where: { name: serviceName },
      update: {}, 
      create: { name: serviceName },
    });
  }

  // 2. Seed the 8 Mandatory Providers
  console.log('Creating providers (1 to 8)...');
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
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });