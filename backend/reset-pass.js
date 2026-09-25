const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const email = 'ghoshsoubhadra@gmail.com';
  let user = await prisma.user.findUnique({ where: { email } });
  
  const newPasswordHash = await bcrypt.hash('password123', 10);

  if (user) {
    user = await prisma.user.update({
      where: { email },
      data: { passwordHash: newPasswordHash, role: 'organizer' }
    });
    console.log('Updated user password and set role to organizer:', user.email);
  } else {
    user = await prisma.user.create({
      data: {
        name: 'Soubhadra Ghosh',
        email,
        passwordHash: newPasswordHash,
        role: 'organizer'
      }
    });
    console.log('Created new user:', user.email);
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
