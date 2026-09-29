import re

with open('backend/prisma/schema.prisma', 'r', encoding='utf-8') as f:
    content = f.read()

if "subscription OrganizerSubscription?" not in content:
    content = content.replace(
        "payouts Payout[]",
        "payouts Payout[]\n  subscription OrganizerSubscription?"
    )

if "vendors       Vendor[]" not in content:
    content = content.replace(
        "promoCodes    PromoCode[]",
        "promoCodes    PromoCode[]\n  vendors       Vendor[]\n  stalls        Stall[]"
    )

with open('backend/prisma/schema.prisma', 'w', encoding='utf-8') as f:
    f.write(content)
