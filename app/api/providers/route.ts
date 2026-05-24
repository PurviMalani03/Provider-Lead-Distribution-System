// import { NextResponse } from 'next/server';
// import { PrismaClient } from '@prisma/client';
// import { PrismaPg } from '@prisma/adapter-pg';
// import { Pool } from 'pg';

// export async function GET() {
//   try {
//     // 1. Establish the explicit database URL connection context parameters
//     const connectionString = process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_XVkO6YgNLyG2@ep-lucky-flower-aqzv90tf.c-8.us-east-1.aws.neon.tech/neondb?sslmode=require';

//     // 2. Initialize a fresh PostgreSQL pool matching your system runtime configuration
//     const pool = new Pool({ connectionString });
//     const adapter = new PrismaPg(pool);
//     const prisma = new PrismaClient({ adapter });

//     // 3. Fetch the 8 providers cleanly using the synchronized adapter client
//     const providersData = await prisma.provider.findMany({
//       orderBy: { id: 'asc' },
//     });

//     // 4. Map the retrieved dataset records cleanly for your frontend dashboard components
//     const formattedProviders = providersData.map((provider: any) => {
//       const remainingQuota = Math.max(0, provider.monthlyQuota - (provider.leadsReceived || 0));

//       return {
//         id: provider.id,
//         name: provider.name,
//         leadsReceivedCount: provider.leadsReceived || 0,
//         remainingQuota: remainingQuota,
//         assignedLeads: [], // Safe empty fallback array clears inner type verification hurdles
//       };
//     });

//     // 5. Clean up the connection pooling resources to prevent thread leaks
//     await prisma.$disconnect();
//     await pool.end();

//     return NextResponse.json({ success: true, providers: formattedProviders });

//   } catch (error: any) {
//     console.error('Direct adapter client runtime error log:', error);
//     return NextResponse.json({ success: false, error: error.message || 'Internal Server Error' }, { status: 500 });
//   }
// }

import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

export async function GET() {
  const connectionString = process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_XVkO6YgNLyG2@ep-lucky-flower-aqzv90tf.c-8.us-east-1.aws.neon.tech/neondb?sslmode=require';
  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    const providersData = await prisma.provider.findMany({
      orderBy: { id: 'asc' },
      include: {
        leadAllocations: {
          include: {
            lead: true,
          },
        },
      },
    });

    const formattedProviders = providersData.map((provider: any) => {
      const remainingQuota = Math.max(0, provider.monthlyQuota - provider.leadsReceived);

      const assignedLeadsList = provider.leadAllocations.map((alloc: any) => ({
        id: alloc.lead.id,
        name: alloc.lead.name,
        phone: alloc.lead.phone,
        city: alloc.lead.city,
        description: alloc.lead.description,
        assignedAt: alloc.assignedAt,
      }));

      return {
        id: provider.id,
        name: provider.name,
        leadsReceivedCount: provider.leadsReceived,
        remainingQuota: remainingQuota,
        assignedLeads: assignedLeadsList,
      };
    });

    return NextResponse.json({ success: true, providers: formattedProviders });

  } catch (error: any) {
    console.error('Dashboard backend fetch failure:', error);
    return NextResponse.json({ success: false, error: error.message || 'Internal Server Error' }, { status: 500 });
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
} 