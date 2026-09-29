import {
  Controller, Get, Put, Post, Delete,
  Param, Body, Query, Request, UseGuards, ParseIntPipe, DefaultValuePipe,
} from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../common/roles.guard";
import { Roles } from "../common/roles.decorator";
import { AdminService } from "./admin.service";

@Controller("admin")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("admin")
export class AdminController {
  constructor(private adminService: AdminService) {}

  /* â”€â”€ Analytics â”€â”€ */
  @Get("analytics")
  getAnalytics() {
    return this.adminService.getAnalytics();
  }

  /* â”€â”€ Users â”€â”€ */
  @Get("users")
  getUsers(
    @Query("page", new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query("limit", new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query("search") search?: string,
  ) {
    return this.adminService.getUsers(page, limit, search);
  }

  @Get("users/:id")
  getUserById(@Param("id") id: string) {
    return this.adminService.getUserById(id);
  }

  @Put("users/:id")
  updateUser(
    @Request() req: any,
    @Param("id") id: string,
    @Body() body: { role?: string; name?: string; isSuspended?: boolean },
  ) {
    return this.adminService.updateUser(req.user.id, id, body);
  }

  @Delete("users/:id")
  deleteUser(@Request() req: any, @Param("id") id: string) {
    return this.adminService.deleteUser(req.user.id, id);
  }

  /* â”€â”€ Organizers â”€â”€ */
  @Get("organizers")
  getOrganizers(@Query("status") status?: string, @Query("search") search?: string) {
    return this.adminService.getOrganizers(status, search);
  }

  @Post("organizers/invite")
  inviteOrganizer(@Request() req: any, @Body() body: { name: string; email: string; companyName?: string }) {
    return this.adminService.inviteOrganizer(req.user.id, body);
  }

  @Put("organizers/:id/approve")
  approveOrganizer(@Request() req: any, @Param("id") id: string) {
    return this.adminService.updateOrganizerStatus(req.user.id, id, "approved");
  }

  @Put("organizers/:id/reject")
  rejectOrganizer(@Request() req: any, @Param("id") id: string) {
    return this.adminService.updateOrganizerStatus(req.user.id, id, "rejected");
  }

  @Put("organizers/:id/suspend")
  suspendOrganizer(@Request() req: any, @Param("id") id: string) {
    return this.adminService.updateOrganizerStatus(req.user.id, id, "suspended");
  }

  /* â”€â”€ Events â”€â”€ */
  @Get("events")
  getAllEvents(
    @Query("page", new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query("limit", new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query("status") status?: string,
  ) {
    return this.adminService.getAllEvents(page, limit, status);
  }

  @Post("events")
  createEvent(@Request() req: any, @Body() body: any) {
    return this.adminService.adminCreateEvent(req.user.id, body);
  }

  @Put("events/:id")
  updateEvent(@Request() req: any, @Param("id") id: string, @Body() body: Record<string, unknown>) {
    return this.adminService.adminUpdateEvent(req.user.id, id, body);
  }

  @Put("events/:id/publish")
  publishEvent(@Request() req: any, @Param("id") id: string) {
    return this.adminService.adminPublishEvent(req.user.id, id);
  }

  @Delete("events/:id")
  deleteEvent(@Request() req: any, @Param("id") id: string) {
    return this.adminService.adminDeleteEvent(req.user.id, id);
  }

  /* â”€â”€ Payments (attendee â†’ platform) â”€â”€ */
  @Get("payments")
  getPayments() {
    return this.adminService.getPayments();
  }

  /* â”€â”€ Payouts â”€â”€ */
  @Get("payouts")
  getPayouts(@Query("status") status?: string) {
    return this.adminService.getPayouts(status);
  }

  @Post("payouts")
  createPayout(
    @Request() req: any,
    @Body() body: { organizerId: string; amount: number },
  ) {
    return this.adminService.createPayout(req.user.id, body.organizerId, body.amount);
  }

  @Put("payouts/:id/process")
  processPayout(@Request() req: any, @Param("id") id: string) {
    return this.adminService.processPayout(req.user.id, id);
  }

  @Put("payouts/:id/reject")
  rejectPayout(@Request() req: any, @Param("id") id: string) {
    return this.adminService.rejectPayout(req.user.id, id);
  }

  /* â”€â”€ Audit Logs â”€â”€ */
  @Get("audit-logs")
  getAuditLogs(
    @Query("limit", new DefaultValuePipe(50), ParseIntPipe) limit: number,
  ) {
    return this.adminService.getAuditLogs(limit);
  }

  /* -- Subscription Plans -- */
  @Get("subscription-plans")
  getSubscriptionPlans() {
    return this.adminService.getSubscriptionPlans();
  }

  @Post("subscription-plans")
  createSubscriptionPlan(@Body() body: any) {
    return this.adminService.createSubscriptionPlan(body);
  }

  @Put("subscription-plans/:id")
  updateSubscriptionPlan(@Param("id") id: string, @Body() body: any) {
    return this.adminService.updateSubscriptionPlan(id, body);
  }

  @Delete("subscription-plans/:id")
  deleteSubscriptionPlan(@Param("id") id: string) {
    return this.adminService.deleteSubscriptionPlan(id);
  }
}


