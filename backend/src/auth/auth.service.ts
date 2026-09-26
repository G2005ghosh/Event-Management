import { Injectable, ConflictException, UnauthorizedException, NotFoundException, BadRequestException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../prisma/prisma.service";
import * as bcrypt from "bcryptjs";
import { RegisterDto, LoginDto, SendOtpDto, ResetPasswordOtpDto } from "./dto";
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


  async sendOtp(dto: SendOtpDto) {
    const isPhone = /^[0-9\+\-\s]+$/.test(dto.emailOrPhone);
    const user = await this.prisma.user.findFirst({
      where: isPhone ? { phone: dto.emailOrPhone } : { email: dto.emailOrPhone }
    });

    if (!user) throw new NotFoundException("User not found");

    // Generate 6 digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    await this.prisma.user.update({
      where: { id: user.id },
      data: { resetOtp: otp, resetOtpExpires: expires },
    });

    // Send OTP via email (if we have an email, even if they searched by phone we send to email for now)
    // In a real app we'd use Twilio here for phone
    await this.emailService.sendPasswordResetOtp(user.email, user.name, otp).catch(() => {});
    
    return { message: "OTP sent successfully" };
  }

  async resetPasswordWithOtp(dto: ResetPasswordOtpDto) {
    const isPhone = /^[0-9\+\-\s]+$/.test(dto.emailOrPhone);
    const user = await this.prisma.user.findFirst({
      where: isPhone ? { phone: dto.emailOrPhone } : { email: dto.emailOrPhone }
    });

    if (!user) throw new NotFoundException("User not found");
    if (!user.resetOtp || user.resetOtp !== dto.otp) {
      throw new BadRequestException("Invalid OTP");
    }
    if (!user.resetOtpExpires || user.resetOtpExpires < new Date()) {
      throw new BadRequestException("OTP has expired");
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, 10);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { 
        passwordHash,
        resetOtp: null,
        resetOtpExpires: null
      },
    });

    return { message: "Password updated successfully" };
  }

  private _sign(user: { id: string; email: string; name: string; role: string }) {

    const payload = { sub: user.id, email: user.email };
    return {
      access_token: this.jwtService.sign(payload),
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    };
  }
}
