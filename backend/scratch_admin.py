import re

with open("src/admin/admin.service.ts", "r", encoding="utf-8") as f:
    content = f.read()

content = content.replace(
    'import { AuditLogService } from "./audit-log.service";',
    'import { AuditLogService } from "./audit-log.service";\nimport { EmailService } from "../email/email.service";'
)

content = content.replace(
    'private auditLog: AuditLogService,',
    'private auditLog: AuditLogService,\n    private emailService: EmailService,'
)

invite_end = """    await this.auditLog.log(adminId, "INVITE_ORGANIZER", org.id, JSON.stringify({ email: dto.email, name: dto.name }));

    return { message: "Organizer invited successfully", organizer: org };
  }"""

new_invite_end = """    await this.auditLog.log(adminId, "INVITE_ORGANIZER", org.id, JSON.stringify({ email: dto.email, name: dto.name }));

    // Send the invite email
    this.emailService.sendOrganizerInvite(dto.email, dto.name, "Organize@2026").catch(() => {});

    return { message: "Organizer invited successfully", organizer: org };
  }"""

content = content.replace(invite_end, new_invite_end)

with open("src/admin/admin.service.ts", "w", encoding="utf-8") as f:
    f.write(content)
print("done")
