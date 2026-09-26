import re

# UPDATE dto.ts
with open("src/auth/dto.ts", "r", encoding="utf-8") as f:
    dto_content = f.read()

dto_content = dto_content.replace(
    'email: string;\n  password: string;',
    'email: string;\n  phone?: string;\n  password: string;'
)

with open("src/auth/dto.ts", "w", encoding="utf-8") as f:
    f.write(dto_content)


# UPDATE auth.service.ts
with open("src/auth/auth.service.ts", "r", encoding="utf-8") as f:
    auth_content = f.read()

# Replace register
register_old = """  async register(dto: RegisterDto) {
    const exists = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (exists) throw new ConflictException("Email already registered");

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        passwordHash,
        role: dto.role || "attendee",
      },
    });"""

register_new = """  async register(dto: RegisterDto) {
    const exists = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (exists) throw new ConflictException("Email already registered");

    if (dto.phone) {
      const existsPhone = await this.prisma.user.findUnique({ where: { phone: dto.phone } });
      if (existsPhone) throw new ConflictException("Phone number already registered");
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        phone: dto.phone || null,
        passwordHash,
        role: dto.role || "attendee",
      },
    });"""

auth_content = auth_content.replace(register_old, register_new)

# Replace login
login_old = """  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });"""

login_new = """  async login(dto: LoginDto) {
    const isPhone = /^[0-9\+\-\s]+$/.test(dto.email);
    const user = await this.prisma.user.findFirst({ 
      where: isPhone ? { phone: dto.email } : { email: dto.email } 
    });"""

auth_content = auth_content.replace(login_old, login_new)

with open("src/auth/auth.service.ts", "w", encoding="utf-8") as f:
    f.write(auth_content)
print("done")
