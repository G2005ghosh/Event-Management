import re

with open("src/email/email.service.ts", "r", encoding="utf-8") as f:
    content = f.read()

# Replace port 587 and secure: false with port 465 and secure: true
content = content.replace(
    "port: Number(process.env.SMTP_PORT) || 587,",
    "port: Number(process.env.SMTP_PORT) || 465,"
)
content = content.replace(
    "secure: false,",
    "secure: true,"
)

with open("src/email/email.service.ts", "w", encoding="utf-8") as f:
    f.write(content)
print("done")
