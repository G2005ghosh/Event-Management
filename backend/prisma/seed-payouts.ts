import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const organizers = await prisma.organizerProfile.findMany({
    include: { user: true }
  });

  if (organizers.length === 0) {
    console.log("No organizers found");
    return;
  }

  const existingPayouts = await prisma.payout.count();
  if (existingPayouts === 0) {
    const org1 = organizers[0];
    const org2 = organizers[1] || organizers[0];

    const samplePayouts = [
      {
        reference: "PAY-1048",
        organizerId: org1.id,
        amount: 184500,
        method: "Bank transfer",
        period: "01-15 Sep 2026",
        status: "pending",
        createdAt: new Date(),
      },
      {
        reference: "PAY-1047",
        organizerId: org2.id,
        amount: 96240,
        method: "UPI settlement",
        period: "01-15 Sep 2026",
        status: "processing",
        createdAt: new Date(Date.now() - 86400000),
      },
      {
        reference: "PAY-1046",
        organizerId: org1.id,
        amount: 72800,
        method: "Bank transfer",
        period: "16-31 Aug 2026",
        status: "completed",
        completedAt: new Date(Date.now() - 5 * 86400000),
        createdAt: new Date(Date.now() - 5 * 86400000),
      },
      {
        reference: "PAY-1045",
        organizerId: org2.id,
        amount: 48360,
        method: "Bank transfer",
        period: "16-31 Aug 2026",
        status: "completed",
        completedAt: new Date(Date.now() - 7 * 86400000),
        createdAt: new Date(Date.now() - 7 * 86400000),
      }
    ];

    for (const p of samplePayouts) {
      await prisma.payout.create({ data: p });
    }
    console.log("Seeded sample payouts successfully");
  } else {
    console.log(`Already have ${existingPayouts} payouts`);
  }
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());