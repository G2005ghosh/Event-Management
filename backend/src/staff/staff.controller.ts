import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { StaffService } from './staff.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('events/:eventId/staff')
@UseGuards(JwtAuthGuard)
export class StaffController {
  constructor(private readonly staffService: StaffService) {}

  @Get()
  getStaff(@Param('eventId') eventId: string) {
    return this.staffService.findAll(eventId);
  }
  @Get('departments')
  getDepartments(@Param('eventId') eventId: string) {
    return this.staffService.findDepartments(eventId);
  }
  @Post()
  createStaff(@Param('eventId') eventId: string, @Body() data: any) {
    return this.staffService.create(eventId, data);
  }
  @Put(':id')
  updateStaff(@Param('id') id: string, @Body() data: any) {
    return this.staffService.update(id, data);
  }
  @Delete(':id')
  deleteStaff(@Param('id') id: string) {
    return this.staffService.remove(id);
  }
  @Post('departments')
  createDepartment(@Param('eventId') eventId: string, @Body() data: any) {
    return this.staffService.createDepartment(eventId, data);
  }
}
