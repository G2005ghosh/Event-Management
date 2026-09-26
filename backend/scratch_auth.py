import re

with open("src/auth/auth.service.ts", "r", encoding="utf-8") as f:
    content = f.read()

content = content.replace(
    'import { RegisterDto, LoginDto } from "./dto";',
    'import { RegisterDto, LoginDto } from "./dto";\nimport { EmailService } from "../email/email.service";'
)

content = content.replace(
    'private jwtService: JwtService,',
    'private jwtService: JwtService,\n    private emailService: EmailService,'
)

# Find where it returns after register
register_end = """        });
      }

      return this._sign(user);
    }"""
    
new_register_end = """        });
      }

      // Send welcome email asynchronously
      this.emailService.sendWelcomeEmail(user.email, user.name).catch(() => {});

      return this._sign(user);
    }"""

content = content.replace(register_end, new_register_end)

with open("src/auth/auth.service.ts", "w", encoding="utf-8") as f:
    f.write(content)
print("done")
