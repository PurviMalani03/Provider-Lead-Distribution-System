import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

export async function POST(request: Request) {
  const connectionString = process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_XVkO6YgNLyG2@ep-lucky-flower-aqzv90tf.c-8.us-east-1.aws.neon.tech/neondb?sslmode=require';
  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    const { action } = await request.json();

    // TOOL 1 & 2: Webhook Quota Reset (Enforcing Idempotency + Deep Clean)
    if (action === 'reset_quota') {
      await prisma.leadAllocation.deleteMany({});
      await prisma.lead.deleteMany({});

      // Quotas remain strictly at 10 as required!
      await prisma.provider.updateMany({
        data: {
          monthlyQuota: 10,
          leadsReceived: 0,
        },
      });

      return NextResponse.json({ success: true, message: 'Database wiped clean! All provider quotas reset strictly to 10.' });
    }

    // TOOL 3: Simultaneous Multi-Service Lead Generator
    if (action === 'stress_test') {
      const host = request.headers.get('host') || 'localhost:3001';
      const protocol = host.includes('localhost') ? 'http' : 'https';
      const baseUrl = `${protocol}://${host}`;

      // 👉 Dynamically distribute the 10 parallel leads across ALL 3 services!
      const batchLeads = Array.from({ length: 10 }).map((_, index) => {
        const timestamp = Date.now();
        
        // This distributes: 3 leads for Service 1, 3 leads for Service 2, 4 leads for Service 3
        const serviceNumber = (index % 3) + 1; 
        const serviceType = `Service ${serviceNumber}`;

        return fetch(`${baseUrl}/api/request-service`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: `Stress Test Lead ${index + 1}`,
            phone: `${serviceNumber}000000${timestamp}${index}`, // Unique prefix per service type
            city: 'Load Testing Cluster',
            description: `Automated concurrent traffic thread simulating ${serviceType}.`,
            serviceType: serviceType,
          }),
        });
      });

      // Blast all 3 services concurrently at the exact same millisecond
      const responses = await Promise.all(batchLeads);
      const statuses = await Promise.all(responses.map(res => res.json()));

      return NextResponse.json({ success: true, results: statuses });
    }

    return NextResponse.json({ error: 'Unknown system testing diagnostic action mapping.' }, { status: 400 });

  } catch (error: any) {
    console.error('Diagnostic control panel error captured:', error);
    return NextResponse.json({ success: false, error: error.message || 'Internal Server Error' }, { status: 500 });
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}