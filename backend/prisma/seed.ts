import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Create organizer user
  const demoHash = await bcrypt.hash("password123", 10);
  const organizer = await prisma.user.upsert({
    where: { email: "alex.organizer@gatherly.events" },
    update: {},
    create: {
      name: "Alex Morgan",
      email: "alex.organizer@gatherly.events",
      passwordHash: demoHash,
      role: "organizer",
    },
  });

  const attendee = await prisma.user.upsert({
    where: { email: "sarah.attendee@gatherly.events" },
    update: {},
    create: {
      name: "Sarah Chen",
      email: "sarah.attendee@gatherly.events",
      passwordHash: demoHash,
      role: "attendee",
    },
  });

  // Create Super Admin from env vars
  const adminEmail = process.env.SUPER_ADMIN_EMAIL || "admin@gatherly.events";
  const adminPassword = process.env.SUPER_ADMIN_PASSWORD || "password123";
  const adminName = process.env.SUPER_ADMIN_NAME || "Gatherly Super Admin";
  const adminHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { passwordHash: adminHash, name: adminName },
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash: adminHash,
      role: "admin",
    },
  });
  console.log(`Super Admin seeded: ${adminEmail}`);
    let orgProfile = await prisma.organizerProfile.findUnique({ where: { userId: organizer.id } });
  if (!orgProfile) {
    orgProfile = await prisma.organizerProfile.create({
      data: { userId: organizer.id, companyName: "Gatherly Events Co.", verified: true },
    });
  }

  // Create sample events
  const events = [
    {
      title: "TechConf 2026",
      slug: "techconf-2026",
      description: "The premier technology conference for developers and innovators. Join 3000+ professionals for 2 days of cutting-edge talks, workshops, and networking.",
      category: "conference",
      startDate: new Date("2026-11-15T09:00:00Z"),
      endDate: new Date("2026-11-16T18:00:00Z"),
      venueName: "Bangalore International Centre",
      address: "Domlur, Bengaluru, Karnataka 560071",
      city: "Bangalore",
      country: "India",
      status: "published",
      bannerUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800",
      maxCapacity: 3000,
    },
    {
      title: "Startup Summit India",
      slug: "startup-summit-india-2026",
      description: "Connect with India biggest startup ecosystem. Featuring pitch competitions, investor meets, and masterclasses from unicorn founders.",
      category: "b2b",
      startDate: new Date("2026-12-05T10:00:00Z"),
      endDate: new Date("2026-12-06T19:00:00Z"),
      venueName: "NSIC Exhibition Ground",
      address: "Okhla Industrial Estate, New Delhi 110020",
      city: "New Delhi",
      country: "India",
      status: "published",
      bannerUrl: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800",
      maxCapacity: 2000,
    },
    {
      title: "Sunburn Festival 2026",
      slug: "sunburn-festival-2026",
      description: "Asia iconic electronic music festival returns to Goa. 72 hours of non-stop music across 5 stages with world-class DJs.",
      category: "concert",
      startDate: new Date("2026-12-27T16:00:00Z"),
      endDate: new Date("2026-12-30T06:00:00Z"),
      venueName: "Vagator Beach",
      address: "Vagator, North Goa 403509",
      city: "Goa",
      country: "India",
      status: "published",
      bannerUrl: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800",
      maxCapacity: 50000,
    },
    {
      title: "AI & ML Summit 2026",
      slug: "ai-ml-summit-2026",
      description: "Deep dive into artificial intelligence, machine learning, and the future of automation. Hands-on workshops with real-world datasets.",
      category: "conference",
      startDate: new Date("2026-11-28T09:00:00Z"),
      endDate: new Date("2026-11-29T17:00:00Z"),
      venueName: "Hyderabad International Convention Centre",
      address: "Madhapur, Hyderabad 500081",
      city: "Hyderabad",
      country: "India",
      status: "published",
      bannerUrl: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800",
      maxCapacity: 1500,
    },
    {
      title: "Grand Destination Wedding Expo",
      slug: "grand-destination-wedding-expo-2026",
      description: "Discover the finest wedding vendors, planners, and venues at India premier wedding exhibition. Curated for couples planning their dream wedding.",
      category: "wedding",
      startDate: new Date("2026-12-14T11:00:00Z"),
      endDate: new Date("2026-12-15T20:00:00Z"),
      venueName: "The Leela Palace",
      address: "Airport Road, Kodihalli, Bengaluru 560008",
      city: "Bangalore",
      country: "India",
      status: "published",
      bannerUrl: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=800",
      maxCapacity: 500,
    },
    {
      title: "DevFest India 2026",
      slug: "devfest-india-2026",
      description: "Google DevFest is a community-run developer festival across India. Sessions covering Flutter, Firebase, Android, Cloud, AI, and more.",
      category: "conference",
      startDate: new Date("2026-12-10T09:00:00Z"),
      endDate: new Date("2026-12-10T18:00:00Z"),
      venueName: "JW Marriott Hotel",
      address: "Vittal Mallya Road, Bengaluru 560001",
      city: "Bangalore",
      country: "India",
      status: "published",
      bannerUrl: "https://images.unsplash.com/photo-1551818255-e6e10975bc17?w=800",
      maxCapacity: 800,
    },
  ];

  const ticketTierTemplates: Record<string, any[]> = {
    "techconf-2026": [
      { name: "Early Bird", price: 1999, quantityTotal: 500 },
      { name: "Standard", price: 3499, quantityTotal: 2000 },
      { name: "VIP", price: 7999, quantityTotal: 300 },
    ],
    "startup-summit-india-2026": [
      { name: "Delegate", price: 2999, quantityTotal: 1500 },
      { name: "Startup Pass", price: 1499, quantityTotal: 400 },
      { name: "Investor Pass", price: 9999, quantityTotal: 50 },
    ],
    "sunburn-festival-2026": [
      { name: "General Admission", price: 4999, quantityTotal: 40000 },
      { name: "Camping Pass", price: 7999, quantityTotal: 8000 },
      { name: "VIP Lounge", price: 15999, quantityTotal: 2000 },
    ],
    "ai-ml-summit-2026": [
      { name: "General", price: 2499, quantityTotal: 1200 },
      { name: "Workshop Bundle", price: 4999, quantityTotal: 300 },
    ],
    "grand-destination-wedding-expo-2026": [
      { name: "Couple Pass", price: 0, quantityTotal: 400 },
      { name: "Premium Couple", price: 999, quantityTotal: 100 },
    ],
    "devfest-india-2026": [
      { name: "Community", price: 0, quantityTotal: 600 },
      { name: "Professional", price: 999, quantityTotal: 200 },
    ],
  };

  for (const eventData of events) {
    const existing = await prisma.event.findUnique({ where: { slug: eventData.slug } });
    if (!existing) {
      const created = await prisma.event.create({
        data: {
          ...eventData,
          organizerId: orgProfile.id,
          ticketTiers: {
            create: ticketTierTemplates[eventData.slug] || [
              { name: "General Admission", price: 999, quantityTotal: 100 },
            ],
          },
        },
      });
      console.log("Created event:", created.title);
    } else {
      console.log("Event already exists:", eventData.title);
    }
  }

  // Create a registration for Sarah
  const techconf = await prisma.event.findUnique({ where: { slug: "techconf-2026" }, include: { ticketTiers: true } });
  if (techconf && attendee) {
    const existing = await prisma.registration.findFirst({ where: { userId: attendee.id, eventId: techconf.id } });
    if (!existing && techconf.ticketTiers.length > 0) {
      const tier = techconf.ticketTiers[0];
      const reg = await prisma.registration.create({
        data: { eventId: techconf.id, ticketTierId: tier.id, userId: attendee.id },
      });
      await prisma.payment.create({
        data: { registrationId: reg.id, amount: tier.price, currency: tier.currency },
      });
      console.log("Created sample registration for Sarah");
    }
  }

  console.log("Seeding done!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
