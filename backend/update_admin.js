const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const admin = await prisma.user.updateMany({
    where: { role: 'admin' },
    data: { email: 'admin@gatherly.com' }
  });
  console.log('Admin users updated:', admin.count);
}
main()
  .catch(e => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
