// import { NextResponse } from 'next/server';

// // Define a type for the Provider structure based on your schema
// interface ProviderType {
//   id: number;
//   name: string;
//   monthlyQuota: number;
//   leadsReceived: number;
//   lastAssignedAt: Date;
// }

// export async function POST(request: Request) {
//   try {
//     // Dynamically require Prisma Client to bypass IDE static indexing blocks
//     const { PrismaClient } = require('@prisma/client');
//     const prisma = new PrismaClient();

//     // 1. Read the customer data coming from the frontend form
//     const body = await request.json();
//     const { name, phone, city, description, serviceType } = body;

//     // 2. Enforce Duplicate Rule at the Database Level [cite: 96, 105]
//     const existingService = await prisma.service.findUnique({
//       where: { name: serviceType },
//     });

//     if (!existingService) {
//       return NextResponse.json({ error: 'Selected service type does not exist.' }, { status: 400 });
//     }

//     const existingLead = await prisma.lead.findUnique({
//       where: {
//         phone_serviceId: {
//           phone: phone,
//           serviceId: existingService.id,
//         },
//       },
//     });

//     if (existingLead) { // [cite: 97, 102]
//       return NextResponse.json(
//         { error: 'A lead with this phone number already exists for this service.' },
//         { status: 400 }
//       );
//     }

//     // 3. Start our Safe Concurrency Transaction [cite: 18, 55, 117, 169]
//     const assignmentResult = await prisma.$transaction(async (tx: any) => {
      
//       // A. Fetch all providers and LOCK their rows
//       const allProviders = await tx.$queryRawUnsafe(
//         'SELECT * FROM "Provider" FOR UPDATE'
//       ) as ProviderType[];

//       // Filter out anyone who has already met or exceeded their max monthly quota of 10 [cite: 53, 63, 115]
//       const availableProviders = allProviders.filter((p: ProviderType) => p.leadsReceived < p.monthlyQuota);

//       // B. Determine Mandatory Providers based on rules [cite: 51, 64, 65]
//       let mandatoryIds: number[] = [];
//       if (serviceType === 'Service 1') mandatoryIds = [1]; // [cite: 66, 67]
//       if (serviceType === 'Service 2') mandatoryIds = [5]; // [cite: 68, 69]
//       if (serviceType === 'Service 3') mandatoryIds = [1, 4]; // [cite: 70, 71]

//       const assignedProviders: ProviderType[] = [];

//       // Try to assign mandatory providers first if they have space [cite: 114]
//       for (const id of mandatoryIds) {
//         const provider = availableProviders.find((p: ProviderType) => p.id === id);
//         if (provider) {
//           assignedProviders.push(provider);
//         }
//       }

//       // C. Fair Allocation Round-Robin Phase [cite: 52, 73, 74]
//       if (assignedProviders.length < 3) { // [cite: 72, 113]
//         let poolIds: number[] = [];
//         if (serviceType === 'Service 1') poolIds = [2, 3, 4]; // [cite: 77, 78]
//         if (serviceType === 'Service 2') poolIds = [6, 7, 8]; // [cite: 79, 80]
//         if (serviceType === 'Service 3') poolIds = [2, 3, 5, 6, 7, 8]; // [cite: 81, 82]

//         // Filter pool to providers not already assigned [cite: 116]
//         let poolProviders = availableProviders.filter(
//           (p: ProviderType) => poolIds.includes(p.id) && !assignedProviders.some((ap: ProviderType) => ap.id === p.id)
//         );

//         // SORT FAIRNESS RULE: Sort by 'lastAssignedAt' ascending [cite: 83, 84, 85]
//         poolProviders.sort((a: ProviderType, b: ProviderType) => 
//           new Date(a.lastAssignedAt).getTime() - new Date(b.lastAssignedAt).getTime()
//         );

//         // Fill remaining slots until we hit exactly 3 [cite: 72, 113]
//         while (assignedProviders.length < 3 && poolProviders.length > 0) {
//           const nextProvider = poolProviders.shift();
//           if (nextProvider) {
//             assignedProviders.push(nextProvider);
//           }
//         }
//       }

//       // D. Final Verification
//       if (assignedProviders.length < 3) { 
//         throw new Error('Not enough providers available with remaining quota to fulfill allocation.');
//       }

//       // E. Save to database [cite: 44, 49, 108]
//       const newLead = await tx.lead.create({
//         data: {
//           name,
//           phone,
//           city,
//           description,
//           serviceId: existingService.id,
//         },
//       });

//       // Update metrics and create allocations for our 3 selected providers [cite: 109, 118]
//       for (const provider of assignedProviders) {
//         await tx.leadAllocation.create({
//           data: {
//             leadId: newLead.id,
//             providerId: provider.id,
//           },
//         });

//         await tx.provider.update({
//           where: { id: provider.id },
//           data: {
//             leadsReceived: { increment: 1 },
//             lastAssignedAt: new Date(), // Rotate to back of the line [cite: 84]
//           },
//         });
//       }

//       return newLead;
//     });

//     // 4. Return success response to frontend
//     return NextResponse.json({
//       success: true,
//       message: 'Lead created and distributed successfully!',
//       leadId: assignmentResult.id,
//     });

//   } catch (error: any) {
//     console.error('Core allocation failure:', error);
//     return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
//   }
// }

import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

interface ProviderType {
  id: number;
  name: string;
  monthlyQuota: number;
  leadsReceived: number;
  lastAssignedAt: Date;
}

export async function POST(request: Request) {
  const connectionString = process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_XVkO6YgNLyG2@ep-lucky-flower-aqzv90tf.c-8.us-east-1.aws.neon.tech/neondb?sslmode=require';
  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    const body = await request.json();
    const { name, phone, city, description, serviceType } = body;

    if (!name || !phone || !city || !description || !serviceType) {
      return NextResponse.json({ error: 'Missing mandatory form fields' }, { status: 400 });
    }

    const existingService = await prisma.service.findUnique({
      where: { name: serviceType },
    });

    if (!existingService) {
      return NextResponse.json({ error: 'Selected service type does not exist.' }, { status: 400 });
    }

    const assignmentResult = await prisma.$transaction(async (tx) => {
      // Row-lock provider records to insulate against parallel race conditions
      const allProviders = await tx.$queryRawUnsafe(
        'SELECT * FROM "Provider" FOR UPDATE'
      ) as ProviderType[];

      const availableProviders = allProviders.filter((p: ProviderType) => p.leadsReceived < p.monthlyQuota);

      // Handle mandatory rule distributions
      let mandatoryIds: number[] = [];
      if (serviceType === 'Service 1') mandatoryIds = [1];
      if (serviceType === 'Service 2') mandatoryIds = [5];
      if (serviceType === 'Service 3') mandatoryIds = [1, 4];

      const assignedProviders: ProviderType[] = [];

      for (const id of mandatoryIds) {
        const provider = availableProviders.find((p: ProviderType) => p.id === id);
        if (provider) {
          assignedProviders.push(provider);
        }
      }

      if (assignedProviders.length < 3) {
        let poolIds: number[] = [];
        if (serviceType === 'Service 1') poolIds = [2, 3, 4];
        if (serviceType === 'Service 2') poolIds = [6, 7, 8];
        if (serviceType === 'Service 3') poolIds = [2, 3, 5, 6, 7, 8];

        let poolProviders = availableProviders.filter(
          (p: ProviderType) => poolIds.includes(p.id) && !assignedProviders.some((ap: ProviderType) => ap.id === p.id)
        );

        // Sort by fairness round-robin priority metrics
        poolProviders.sort((a: ProviderType, b: ProviderType) => 
          new Date(a.lastAssignedAt).getTime() - new Date(b.lastAssignedAt).getTime()
        );

        while (assignedProviders.length < 3 && poolProviders.length > 0) {
          const nextProvider = poolProviders.shift();
          if (nextProvider) {
            assignedProviders.push(nextProvider);
          }
        }
      }

      if (assignedProviders.length < 3) {
        throw new Error('ALLOCATION_FAILED: Insufficient providers available with remaining quota.');
      }

      // Persist to relational table mappings
      const newLead = await tx.lead.create({
        data: {
          name,
          phone,
          city,
          description,
          serviceId: existingService.id,
        },
      });

      for (const provider of assignedProviders) {
        await tx.leadAllocation.create({
          data: {
            leadId: newLead.id,
            providerId: provider.id,
          },
        });

        await tx.provider.update({
          where: { id: provider.id },
          data: {
            leadsReceived: { increment: 1 },
            lastAssignedAt: new Date(),
          },
        });
      }

      return newLead;
    });

    return NextResponse.json({
      success: true,
      message: 'Lead created and distributed successfully!',
      leadId: assignmentResult.id,
    });

  } catch (error: any) {
    console.error('Core allocation failure:', error);

    if (error.code === 'P2002') {
      return NextResponse.json(
        { success: false, error: 'Duplicate Lead: This phone number has already requested this exact service.' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: error.message || 'Internal Server Error' }, 
      { status: error.message?.includes('ALLOCATION_FAILED') ? 422 : 500 }
    );
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}