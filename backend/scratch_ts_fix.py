import re

# Fix email.service.ts
with open("src/email/email.service.ts", "r", encoding="utf-8") as f:
    content = f.read()

content = content.replace(
    'this.logger.error(`Failed to send email to ${to}: ${error.message}`);',
    'this.logger.error(`Failed to send email to ${to}: ${(error as any).message}`);'
)

with open("src/email/email.service.ts", "w", encoding="utf-8") as f:
    f.write(content)

# Fix registrations.service.ts
with open("src/registrations/registrations.service.ts", "r", encoding="utf-8") as f:
    content = f.read()

content = content.replace(
    'constructor(private prisma: PrismaService) {',
    'constructor(private prisma: PrismaService, private emailService: EmailService) {'
)

with open("src/registrations/registrations.service.ts", "w", encoding="utf-8") as f:
    f.write(content)
print("done")
