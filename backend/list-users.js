const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, isSuspended: true, createdAt: true }
  });
  console.log('\n=== All Users in Database ===');
  console.table(users);
  console.log(`Total: ${users.length} users\n`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
