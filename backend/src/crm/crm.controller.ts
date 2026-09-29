import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { CrmService } from './crm.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('events/:eventId/crm')
@UseGuards(JwtAuthGuard)
export class CrmController {
  constructor(private readonly crmService: CrmService) {}

  @Get('leads')
  getLeads(@Param('eventId') eventId: string) {
    return this.crmService.getLeads(eventId);
  }
  @Post('leads')
  createLead(@Param('eventId') eventId: string, @Body() data: any) {
    return this.crmService.createLead(eventId, data);
  }
  @Put('leads/:id')
  updateLead(@Param('id') id: string, @Body() data: any) {
    return this.crmService.updateLead(id, data);
  }

  @Get('deliverables')
  getDeliverables(@Param('eventId') eventId: string) {
    return this.crmService.getDeliverables(eventId);
  }
  @Post('deliverables')
  createDeliverable(@Body() data: any) {
    return this.crmService.createDeliverable(data);
  }
  @Put('deliverables/:id')
  updateDeliverable(@Param('id') id: string, @Body() data: any) {
    return this.crmService.updateDeliverable(id, data);
  }
}
