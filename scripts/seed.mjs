/**
 * Seed script — run with: node scripts/seed.mjs
 * Requires firebase-admin: npm install -g firebase-admin
 * Set GOOGLE_APPLICATION_CREDENTIALS to your service account key path
 *
 * Usage:
 *   export GOOGLE_APPLICATION_CREDENTIALS=/path/to/serviceAccount.json
 *   ADMIN_UID=your-admin-uid node scripts/seed.mjs
 */
import { initializeApp, cert, applicationDefault } from 'firebase-admin/app'
import { getFirestore, Timestamp } from 'firebase-admin/firestore'

initializeApp({ credential: applicationDefault() })
const db = getFirestore()

const ADMIN_UID = process.env.ADMIN_UID || 'REPLACE_WITH_ADMIN_UID'

const slots = [
  { date: '2025-07-07', startTime: '09:00', endTime: '10:00' },
  { date: '2025-07-07', startTime: '10:00', endTime: '11:00' },
  { date: '2025-07-08', startTime: '09:00', endTime: '10:00' },
  { date: '2025-07-08', startTime: '14:00', endTime: '15:00' },
  { date: '2025-07-09', startTime: '09:00', endTime: '10:00' },
  { date: '2025-07-10', startTime: '10:00', endTime: '11:00' },
]

async function run() {
  for (const slot of slots) {
    const ref = await db.collection('availability_slots').add({
      ...slot,
      status: 'available',
      maxStudents: 1,
      currentBookingsCount: 0,
      createdBy: ADMIN_UID,
      createdAt: Timestamp.now(),
    })
    console.log(`✓ Created slot ${ref.id} — ${slot.date} ${slot.startTime}`)
  }
  console.log('\nSeeding complete. ✅')
  process.exit(0)
}

run().catch((e) => { console.error(e); process.exit(1) })
