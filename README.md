Provider Lead Distribution System
A high-performance, concurrent lead routing engine built with Next.js, Prisma, and PostgreSQL. This system dynamically distributes incoming customer requests to a pool of service providers based on strict routing rules, fairness algorithms, and absolute quota limits.

✨ Core Features
Concurrency & Deadlock Prevention: Utilizes sequential database row-locking (FOR UPDATE ORDER BY id ASC) within Prisma $transaction blocks to safely process simultaneous mass lead injections without race conditions or database panics.

Fairness Algorithm: Implements a Round-Robin distribution model using a lastAssignedAt timestamp to ensure backup pool leads are distributed evenly among eligible providers.

Strict Quota Enforcement: Hard-capped provider limits (10 leads/month). The engine evaluates live database state before every assignment to prevent over-allocation.

Live Sync Dashboard: A responsive, dark-mode administrative dashboard that polls real-time distribution metrics, assignments, and provider capacities.

Integrated Stress Testing: Built-in /test-tools webhook API to deep-clean the database, reset quotas, and fire parallel multi-service requests to simulate real-world traffic spikes.

🛠️ Tech Stack
Framework: Next.js (App Router)

Database: PostgreSQL (Neon Serverless)

ORM: Prisma Client

Styling: Inline CSS / CSS Modules (Premium Dark Mode UI)

📋 Distribution Rules Engine
The core routing algorithm (app/api/request-service/route.ts) enforces the following business logic for every incoming lead. Each lead must be assigned to exactly 3 total providers.

Service Type	Mandatory Provider(s)	Eligible Backup Pool
Service 1	Provider 1	Providers 2, 3, 4
Service 2	Provider 5	Providers 6, 7, 8
Service 3	Providers 1 & 4	Providers 2, 3, 5, 6, 7, 8
If a mandatory provider has reached their quota, or if the backup pool cannot satisfy the 3-provider minimum without breaching quotas, the transaction safely rolls back and returns an ALLOCATION_FAILED error.

🚀 Getting Started
1. Environment Variables
Create a .env file in the root directory and add your PostgreSQL connection string:

Code snippet
DATABASE_URL="postgresql://user:password@host/db?sslmode=require"
2. Install Dependencies
Bash
npm install
3. Database Setup
Push the Prisma schema to your database to create the required tables (Provider, Service, Lead, LeadAllocation):

Bash
npx prisma db push
(Note: Ensure your database is seeded with 8 Providers and 3 Services before testing).

4. Run the Development Server
Bash
npm run dev
Navigate to http://localhost:3000 to access the customer-facing request form.

🧪 Testing & Diagnostics
To evaluate the system's ability to handle parallel execution and concurrency, navigate to the Test Tools portal (or use an API client like Postman):

Reset Database State: Send a POST request to /api/test-tools with {"action": "reset_quota"}. This safely scrubs all transaction history and resets all provider capacities strictly to 10, while resetting the round-robin fairness clocks.

Concurrent Stress Test: Send a POST request to /api/test-tools with {"action": "stress_test"}. This fires 10 simultaneous, asynchronous leads across all 3 service types at the exact same millisecond to test row-locking integrity.

Alternatively, utilize the Live Dashboard at /dashboard to visually monitor the distribution matrix update in real-time as leads hit the system.

📂 Key Architecture Files
app/page.tsx: Customer-facing submission form (Dark Mode).

app/dashboard/page.tsx: Live-syncing admin interface.

app/api/request-service/route.ts: The core transactional routing and fairness engine.

app/api/test-tools/route.ts: Diagnostic webhooks for state resets and parallel load testing.