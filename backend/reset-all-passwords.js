const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

// Known password resets for all accounts
const resets = [
  { email: 'ghoshsoubhadra@gmail.com',       password: 'password',    role: 'attendee'  },
  { email: 'soubhadraghosh321@gmail.com',    password: 'password',    role: 'organizer' },
  { email: 'soubhadraghosh1234@gmail.com',   password: 'password',    role: 'organizer' },
  { email: 'xx@gmail.com',                   password: 'password',    role: 'organizer' },
  { email: 'alex.organizer@gatherly.events', password: 'password123', role: 'organizer' },
  { email: 'sarah.attendee@gatherly.events', password: 'password123', role: 'attendee'  },
  { email: 'admin@gatherly.events',          password: 'password123', role: 'admin'     },
];

async function main() {
  console.log('\n=== Resetting all user passwords ===\n');
  for (const r of resets) {
    const hash = await bcrypt.hash(r.password, 10);
    await prisma.user.updateMany({
      where: { email: r.email },
      data: { passwordHash: hash },
    });
    console.log(`✓ ${r.email} => password: "${r.password}" (role: ${r.role})`);
  }
  console.log('\nDone! All passwords reset.\n');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
