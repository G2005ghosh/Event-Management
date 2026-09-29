import re

with open('backend/prisma/schema.prisma', 'r', encoding='utf-8') as f:
    content = f.read()

# Add relations to Event
if "sponsorLeads SponsorLead[]" not in content:
    content = content.replace(
        "sponsors      Sponsor[]",
        "sponsors      Sponsor[]\n  sponsorLeads  SponsorLead[]\n  departments   Department[]\n  staff         Staff[]\n  tasks         Task[]"
    )

# Add relations to Sponsor
if "contract     SponsorContract?" not in content:
    content = content.replace(
        "@@map(\"sponsors\")",
        "contract      SponsorContract?\n  deliverables  SponsorDeliverable[]\n\n  @@map(\"sponsors\")"
    )

new_models = """

// --- SPONSOR CRM & FULFILLMENT ---
model SponsorLead {
  id          String   @id @default(uuid())
  eventId     String
  companyName String
  contactName String
  email       String
  phone       String?
  status      String   @default("NEW") // NEW, CONTACTED, PROPOSAL_SENT, NEGOTIATING, WON, LOST
  value       Float?
  notes       String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  event       Event    @relation(fields: [eventId], references: [id], onDelete: Cascade)

  @@map("sponsor_leads")
}

model SponsorContract {
  id          String    @id @default(uuid())
  sponsorId   String    @unique
  amount      Float
  signedAt    DateTime?
  validTill   DateTime?
  documentUrl String?
  sponsor     Sponsor   @relation(fields: [sponsorId], references: [id], onDelete: Cascade)

  @@map("sponsor_contracts")
}

model SponsorDeliverable {
  id          String    @id @default(uuid())
  sponsorId   String
  title       String
  description String?
  status      String    @default("PENDING") // PENDING, IN_PROGRESS, COMPLETED
  dueDate     DateTime?
  sponsor     Sponsor   @relation(fields: [sponsorId], references: [id], onDelete: Cascade)

  @@map("sponsor_deliverables")
}

// --- STAFF & VOLUNTEERS ---
model Department {
  id          String   @id @default(uuid())
  eventId     String
  name        String
  description String?
  event       Event    @relation(fields: [eventId], references: [id], onDelete: Cascade)
  staff       Staff[]

  @@map("departments")
}

model Staff {
  id           String      @id @default(uuid())
  eventId      String
  departmentId String?
  userId       String?
  name         String
  email        String?
  phone        String?
  role         String      @default("VOLUNTEER") // MANAGER, COORDINATOR, VOLUNTEER
  event        Event       @relation(fields: [eventId], references: [id], onDelete: Cascade)
  department   Department? @relation(fields: [departmentId], references: [id], onDelete: SetNull)
  shifts       Shift[]
  tasks        Task[]

  @@map("staff")
}

model Shift {
  id        String   @id @default(uuid())
  staffId   String
  startTime DateTime
  endTime   DateTime
  location  String?
  status    String   @default("SCHEDULED") // SCHEDULED, PRESENT, ABSENT
  staff     Staff    @relation(fields: [staffId], references: [id], onDelete: Cascade)

  @@map("shifts")
}

// --- TASK & OPERATIONS ---
model Task {
  id          String          @id @default(uuid())
  eventId     String
  title       String
  description String?
  status      String          @default("TODO") // TODO, IN_PROGRESS, DONE, BLOCKED
  priority    String          @default("MEDIUM") // LOW, MEDIUM, HIGH, CRITICAL
  dueDate     DateTime?
  assigneeId  String?
  event       Event           @relation(fields: [eventId], references: [id], onDelete: Cascade)
  assignee    Staff?          @relation(fields: [assigneeId], references: [id], onDelete: SetNull)
  checklists  TaskChecklist[]

  @@map("tasks")
}

model TaskChecklist {
  id          String  @id @default(uuid())
  taskId      String
  item        String
  isCompleted Boolean @default(false)
  task        Task    @relation(fields: [taskId], references: [id], onDelete: Cascade)

  @@map("task_checklists")
}
"""

if "model SponsorLead" not in content:
    content += new_models

with open('backend/prisma/schema.prisma', 'w', encoding='utf-8') as f:
    f.write(content)

print("Schema updated successfully.")
