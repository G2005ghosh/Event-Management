export class RegisterDto {
  name: string;
  email: string;
  phone?: string;
  password: string;
  role?: string;
  companyName?: string;
}

export class LoginDto {
  email: string;
  phone?: string;
  password: string;
}

export class SendOtpDto {
  emailOrPhone: string;
}

export class ResetPasswordOtpDto {
  emailOrPhone: string;
  otp: string;
  newPassword: string;
}
