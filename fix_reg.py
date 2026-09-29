import re
with open('backend/src/registrations/registrations.service.ts', 'r', encoding='utf-8') as f:
    s = f.read()

s = re.sub(r'async createRazorpayOrder\(.*?\).*?catch \(err: any\) \{.*?\}', 'async createRazorpayOrder(amount: number, currency: string, eventId: string, ticketTierId: string, userId: string) {\n    return this.paymentsService.createSplitOrder(amount, currency, eventId, ticketTierId, userId);\n  }', s, flags=re.DOTALL)

with open('backend/src/registrations/registrations.service.ts', 'w', encoding='utf-8') as f:
    f.write(s)
print("Updated registrations.service.ts")
