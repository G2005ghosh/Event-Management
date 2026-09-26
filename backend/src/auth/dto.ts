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
