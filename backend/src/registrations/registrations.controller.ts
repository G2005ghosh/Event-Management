import { Controller, Get, Post, Delete, Body, Param, UseGuards, Req } from "@nestjs/common";
import { RegistrationsService } from "./registrations.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@Controller("registrations")
export class RegistrationsController {
  constructor(private registrationsService: RegistrationsService) {}

  @Post("create-order")
  @UseGuards(JwtAuthGuard)
  createOrder(@Req() req: any, @Body() dto: { amount: number; currency: string; eventId: string; ticketTierId: string }) {
    return this.registrationsService.createRazorpayOrder(dto.amount, dto.currency, dto.eventId, dto.ticketTierId, req.user.id);
  }

  @Post("webhook")
  async handleWebhook(@Req() req: any, @Body() body: any) {
    const signature = req.headers["x-razorpay-signature"];
    return this.registrationsService.handleRazorpayWebhook(signature, body);
  }

  @Post("verify-payment")
  @UseGuards(JwtAuthGuard)
  verifyPayment(
    @Req() req: any,
    @Body() dto: {
      eventId: string;
      ticketTierId: string;
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
      amount: number;
      currency: string;
    }
  ) {
    return this.registrationsService.verifyPaymentAndRegister(req.user.id, dto);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  register(@Req() req: any, @Body() dto: { eventId: string; ticketTierId: string }) {
    return this.registrationsService.register(req.user.id, dto);
  }

  @Post("check-in")
  @UseGuards(JwtAuthGuard)
  checkIn(@Body() dto: { qrCodeToken: string; eventId: string }) {
    return this.registrationsService.checkIn(dto.qrCodeToken, dto.eventId);
  }

  @Get("my")
  @UseGuards(JwtAuthGuard)
  myRegistrations(@Req() req: any) {
    return this.registrationsService.myRegistrations(req.user.id);
  }

  @Get(":id")
  @UseGuards(JwtAuthGuard)
  findOne(@Param("id") id: string) {
    return this.registrationsService.findOne(id);
  }

  @Delete(":id")
  @UseGuards(JwtAuthGuard)
  cancel(@Param("id") id: string, @Req() req: any) {
    return this.registrationsService.cancel(id, req.user.id);
  }
}

