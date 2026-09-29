import re

with open('backend/src/registrations/registrations.controller.ts', 'r', encoding='utf-8') as f:
    c = f.read()

if "refundRegistration(" not in c:
    c = c.replace(
        "/* "?"? Manage "?"? */",
        "/* "?"? Manage "?"? */\n  @Post(':id/refund')\n  @UseGuards(JwtAuthGuard, RolesGuard)\n  @Roles('organizer', 'admin')\n  async refundRegistration(@Param('id') id: string) {\n    return this.registrationsService.refund(id);\n  }\n"
    )

with open('backend/src/registrations/registrations.controller.ts', 'w', encoding='utf-8') as f:
    f.write(c)

with open('backend/src/registrations/registrations.service.ts', 'r', encoding='utf-8') as f:
    s = f.read()

if "async refund(id: string)" not in s:
    s = s.replace(
        "async cancel(id: string, userId: string) {",
        """async refund(id: string) {
    const reg = await this.prisma.registration.findUnique({ where: { id }, include: { payment: true } });
    if (!reg) throw new NotFoundException("Registration not found");
    if (reg.status === 'cancelled') throw new BadRequestException("Already cancelled/refunded");

    // In a real app, call Razorpay/Stripe refund API here:
    // await this.razorpay.payments.refund(reg.payment.providerPaymentId, { amount: reg.payment.amount * 100 });

    // Mark as refunded
    await this.prisma.payment.updateMany({
      where: { registrationId: id },
      data: { status: 'refunded' }
    });

    return this.prisma.registration.update({
      where: { id },
      data: { status: 'cancelled' } // we use cancelled for refunded tickets to free up space
    });
  }

  async cancel(id: string, userId: string) {"""
    )

with open('backend/src/registrations/registrations.service.ts', 'w', encoding='utf-8') as f:
    f.write(s)
print("Refund endpoint added.")
