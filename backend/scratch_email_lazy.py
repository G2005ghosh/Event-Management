import re

with open("src/email/email.service.ts", "r", encoding="utf-8") as f:
    content = f.read()

# Remove the constructor completely
content = re.sub(r'  constructor\(\) \{[\s\S]*?\}\n', '', content)

# Update sendMail to dynamically create transporter
send_mail_old = """  private async sendMail(to: string, subject: string, html: string) {
    try {
      if (!process.env.SMTP_USER) {"""

send_mail_new = """  private getTransporter() {
    if (!this.transporter) {
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.ethereal.email',
        port: Number(process.env.SMTP_PORT) || 587,
        secure: false,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
    }
    return this.transporter;
  }

  private async sendMail(to: string, subject: string, html: string) {
    try {
      if (!process.env.SMTP_USER) {"""

content = content.replace(send_mail_old, send_mail_new)

# Replace this.transporter.sendMail with this.getTransporter().sendMail
content = content.replace(
    'const info = await this.transporter.sendMail({',
    'const info = await this.getTransporter().sendMail({'
)

with open("src/email/email.service.ts", "w", encoding="utf-8") as f:
    f.write(content)
print("done")
