import re

with open('backend/prisma/schema.prisma', 'r', encoding='utf-8') as f:
    content = f.read()

# OrganizerProfile missing fields
content = content.replace("verified        Boolean  @default(false)\n  status          String   @default(\"pending\")", "verified        Boolean  @default(false)\n  status          String   @default(\"pending\")\n  businessPan     String?\n  gstNumber       String?\n  kycStatus       String   @default(\"NONE\")\n  kycDocuments    String?")

# Stall missing fields
content = content.replace("size          String   @default(\"Standard\")", "size          String   @default(\"Standard\")\n  stallNumber   String?\n  x             Float?\n  y             Float?")

# Sponsor missing fields
content = content.replace("tier       String  @default(\"silver\")", "tier       String  @default(\"silver\")\n  portalToken String? @unique\n  createdAt  DateTime @default(now())")

# Staff missing fields
content = content.replace("role         String      @default(\"VOLUNTEER\")", "role         String      @default(\"VOLUNTEER\")\n  permissions  String[]    @default([])")

# SubscriptionPlan missing fields
content = content.replace("price       Float", "price       Float\n  currency    String   @default(\"INR\")")

# Vendor missing fields
content = content.replace("contactName   String", "contactName   String\n  notes         String?")

with open('backend/prisma/schema.prisma', 'w', encoding='utf-8') as f:
    f.write(content)

print("Schema fixed")
