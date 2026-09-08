import { Controller, Get, Post, Delete, Body, Param, UseGuards, Req } from "@nestjs/common";
import { RegistrationsService } from "./registrations.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@Controller("registrations")
export class RegistrationsController {
  constructor(private registrationsService: RegistrationsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  register(@Req() req: any, @Body() dto: { eventId: string; ticketTierId: string }) {
    return this.registrationsService.register(req.user.id, dto);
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
