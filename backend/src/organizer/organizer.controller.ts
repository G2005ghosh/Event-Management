import { Controller, Put, Get, Post, Patch, Body, UseGuards, Request, Param } from '@nestjs/common';
import { OrganizerService } from './organizer.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';

@Controller('organizer')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('organizer', 'admin') // Only organizers and admins can access
export class OrganizerController {
  constructor(private readonly organizerService: OrganizerService) {}

  @Get('kyc')
  async getKyc(@Request() req: any) {
    return this.organizerService.getKyc(req.user.id);
  }

  @Put('kyc')
  async updateKyc(@Request() req: any, @Body() body: any) {
    return this.organizerService.updateKyc(req.user.id, body);
  }

  @Get('events')
  async getEvents(@Request() req: any) {
    return this.organizerService.getEvents(req.user.id);
  }

  @Get('stalls')
  async getStalls(@Request() req: any) {
    return this.organizerService.getStalls(req.user.id);
  }

  @Post('stalls')
  async createStall(@Request() req: any, @Body() body: any) {
    return this.organizerService.createStall(req.user.id, body);
  }

  @Patch('stalls/:id')
  async updateStall(@Request() req: any, @Param('id') stallId: string, @Body() body: any) {
    return this.organizerService.updateStall(req.user.id, stallId, body);
  }

  @Post('stalls/positions')
  async updateStallPositions(@Request() req: any, @Body('positions') positions: any[]) {
    return this.organizerService.updateStallPositions(req.user.id, positions);
  }

  @Post('sponsors/:id/portal-link')
  async generateSponsorPortalLink(@Request() req: any, @Param('id') id: string) {
    return this.organizerService.generateSponsorPortalLink(req.user.id, id);
  }

  @Get('sponsors')
  async getSponsors(@Request() req: any) {
    return this.organizerService.getSponsors(req.user.id);
  }

  @Post('sponsors')
  async createSponsor(@Request() req: any, @Body() body: any) {
    return this.organizerService.createSponsor(req.user.id, body);
  }

  @Post('vendors/:id/portal-link')
  async generateVendorPortalLink(@Request() req: any, @Param('id') id: string) {
    return this.organizerService.generateVendorPortalLink(req.user.id, id);
  }

  @Get('vendors')
  async getVendors(@Request() req: any) {
    return this.organizerService.getVendors(req.user.id);
  }

  @Post('vendors')
  async createVendor(@Request() req: any, @Body() body: any) {
    return this.organizerService.createVendor(req.user.id, body);
  }

  @Patch('vendors/:id')
  async updateVendor(@Request() req: any, @Param('id') id: string, @Body() body: any) {
    return this.organizerService.updateVendor(req.user.id, id, body);
  }

  @Patch('sponsors/:id')
  async updateSponsor(@Request() req: any, @Param('id') id: string, @Body() body: any) {
    return this.organizerService.updateSponsor(req.user.id, id, body);
  }

  @Get('staff')
  async getStaff(@Request() req: any) {
    return this.organizerService.getStaff(req.user.id);
  }

  @Post('staff')
  async createStaff(@Request() req: any, @Body() body: any) {
    return this.organizerService.createStaff(req.user.id, body);
  }

  @Post('staff/:id/tasks')
  async createTask(@Request() req: any, @Param('id') staffId: string, @Body() body: any) {
    return this.organizerService.createTask(req.user.id, staffId, body);
  }

  @Post('staff/:id/permissions')
  async updateStaffPermissions(@Request() req: any, @Param('id') staffId: string, @Body('permissions') permissions: string[]) {
    return this.organizerService.updateStaffPermissions(req.user.id, staffId, permissions);
  }

  @Get('billing/plans')
  async getSubscriptionPlans() {
    return this.organizerService.getSubscriptionPlans();
  }

  @Get('billing/current')
  async getCurrentSubscription(@Request() req: any) {
    return this.organizerService.getCurrentSubscription(req.user.id);
  }

  @Post('billing/create-order')
  async createSubscriptionOrder(@Request() req: any, @Body('planId') planId: string) {
    return this.organizerService.createSubscriptionOrder(req.user.id, planId);
  }

  @Post('billing/verify')
  async verifySubscription(@Request() req: any, @Body() body: any) {
    return this.organizerService.verifySubscription(req.user.id, body);
  }

  @Post('check-in')
  async checkInUser(@Request() req: any, @Body() body: { qrCodeToken: string; eventId: string }) {
    return this.organizerService.verifyCheckIn(req.user.id, body);
  }
}




