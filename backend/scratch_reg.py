import re

with open("src/registrations/registrations.service.ts", "r", encoding="utf-8") as f:
    content = f.read()

# Add imports
content = content.replace(
    'import { PrismaService } from "../prisma/prisma.service";',
    'import { PrismaService } from "../prisma/prisma.service";\nimport { EmailService } from "../email/email.service";'
)

# Add dependency injection
content = content.replace(
    'constructor(private prisma: PrismaService) {}',
    'constructor(private prisma: PrismaService, private emailService: EmailService) {}'
)

# Replace the end of verifyPaymentAndRegister
end_verify = """    await this.prisma.ticketTier.update({
      where: { id: dto.ticketTierId },
      data: { quantitySold: { increment: 1 } },
    });

    return this.prisma.registration.findUnique({
      where: { id: reg.id },
      include: { event: true, ticketTier: true, payment: true },
    });
  }"""

new_end_verify = """    await this.prisma.ticketTier.update({
      where: { id: dto.ticketTierId },
      data: { quantitySold: { increment: 1 } },
    });

    const fullReg = await this.prisma.registration.findUnique({
      where: { id: reg.id },
      include: { event: true, ticketTier: true, payment: true, user: true },
    });
    
    if (fullReg && fullReg.user) {
      this.emailService.sendTicketConfirmation(fullReg.user.email, fullReg.event.title, 1, fullReg.qrCodeToken).catch(() => {});
    }

    return fullReg;
  }"""

content = content.replace(end_verify, new_end_verify)

# Also update the free registration endpoint (register)
end_register = """    await this.prisma.ticketTier.update({
      where: { id: dto.ticketTierId },
      data: { quantitySold: { increment: 1 } },
    });

    return this.prisma.registration.findUnique({
      where: { id: reg.id },
      include: { event: true, ticketTier: true, payment: true },
    });
  }"""

new_end_register = """    await this.prisma.ticketTier.update({
      where: { id: dto.ticketTierId },
      data: { quantitySold: { increment: 1 } },
    });

    const fullReg = await this.prisma.registration.findUnique({
      where: { id: reg.id },
      include: { event: true, ticketTier: true, payment: true, user: true },
    });
    
    if (fullReg && fullReg.user) {
      this.emailService.sendTicketConfirmation(fullReg.user.email, fullReg.event.title, 1, fullReg.qrCodeToken).catch(() => {});
    }

    return fullReg;
  }"""

content = content.replace(end_register, new_end_register)

with open("src/registrations/registrations.service.ts", "w", encoding="utf-8") as f:
    f.write(content)
print("done")
