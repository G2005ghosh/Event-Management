import { Injectable, ConflictException, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../prisma/prisma.service";
import * as bcrypt from "bcryptjs";
import { RegisterDto, LoginDto } from "./dto";
import { EmailService } from "../email/email.service";

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private emailService: EmailService,
  ) {}

  async register(dto: RegisterDto) {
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
    });

    if (dto.role === "organizer") {
      await this.prisma.organizerProfile.create({
        data: {
          userId: user.id,
          companyName: dto.companyName || user.name,
        },
      });
    }

    return this._sign(user);
  }

  async login(dto: LoginDto) {
    const isPhone = /^[0-9\+\-\s]+$/.test(dto.email);
    const user = await this.prisma.user.findFirst({ 
      where: isPhone ? { phone: dto.email } : { email: dto.email } 
    });
    if (!user) throw new UnauthorizedException("Invalid credentials");

    if (user.isSuspended) {
      throw new UnauthorizedException("Your account has been suspended by an administrator");
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedException("Invalid credentials");

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastActiveAt: new Date() },
    });

    return this._sign(user);
  }

  private _sign(user: { id: string; email: string; name: string; role: string }) {
    const payload = { sub: user.id, email: user.email };
    return {
      access_token: this.jwtService.sign(payload),
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    };
  }
}
