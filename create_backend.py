import os

# Create directories
os.makedirs("backend/src/staff", exist_ok=True)
os.makedirs("backend/src/tasks", exist_ok=True)
os.makedirs("backend/src/crm", exist_ok=True)

# 1. Staff Module
staff_controller = """import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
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
"""

staff_service = """import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StaffService {
  constructor(private prisma: PrismaService) {}

  findAll(eventId: string) {
    return this.prisma.staff.findMany({ where: { eventId }, include: { department: true, shifts: true } });
  }
  findDepartments(eventId: string) {
    return this.prisma.department.findMany({ where: { eventId } });
  }
  create(eventId: string, data: any) {
    return this.prisma.staff.create({ data: { ...data, eventId } });
  }
  update(id: string, data: any) {
    return this.prisma.staff.update({ where: { id }, data });
  }
  remove(id: string) {
    return this.prisma.staff.delete({ where: { id } });
  }
  createDepartment(eventId: string, data: any) {
    return this.prisma.department.create({ data: { ...data, eventId } });
  }
}
"""

staff_module = """import { Module } from '@nestjs/common';
import { StaffController } from './staff.controller';
import { StaffService } from './staff.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [StaffController],
  providers: [StaffService],
})
export class StaffModule {}
"""

with open("backend/src/staff/staff.controller.ts", "w") as f: f.write(staff_controller)
with open("backend/src/staff/staff.service.ts", "w") as f: f.write(staff_service)
with open("backend/src/staff/staff.module.ts", "w") as f: f.write(staff_module)

# 2. Tasks Module
tasks_controller = """import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('events/:eventId/tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  getTasks(@Param('eventId') eventId: string) {
    return this.tasksService.findAll(eventId);
  }
  @Post()
  createTask(@Param('eventId') eventId: string, @Body() data: any) {
    return this.tasksService.create(eventId, data);
  }
  @Put(':id')
  updateTask(@Param('id') id: string, @Body() data: any) {
    return this.tasksService.update(id, data);
  }
  @Delete(':id')
  deleteTask(@Param('id') id: string) {
    return this.tasksService.remove(id);
  }
}
"""

tasks_service = """import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  findAll(eventId: string) {
    return this.prisma.task.findMany({ where: { eventId }, include: { assignee: true, checklists: true } });
  }
  create(eventId: string, data: any) {
    return this.prisma.task.create({ data: { ...data, eventId } });
  }
  update(id: string, data: any) {
    return this.prisma.task.update({ where: { id }, data });
  }
  remove(id: string) {
    return this.prisma.task.delete({ where: { id } });
  }
}
"""

tasks_module = """import { Module } from '@nestjs/common';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [TasksController],
  providers: [TasksService],
})
export class TasksModule {}
"""

with open("backend/src/tasks/tasks.controller.ts", "w") as f: f.write(tasks_controller)
with open("backend/src/tasks/tasks.service.ts", "w") as f: f.write(tasks_service)
with open("backend/src/tasks/tasks.module.ts", "w") as f: f.write(tasks_module)


# 3. CRM Module
crm_controller = """import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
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
"""

crm_service = """import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CrmService {
  constructor(private prisma: PrismaService) {}

  getLeads(eventId: string) {
    return this.prisma.sponsorLead.findMany({ where: { eventId } });
  }
  createLead(eventId: string, data: any) {
    return this.prisma.sponsorLead.create({ data: { ...data, eventId } });
  }
  updateLead(id: string, data: any) {
    return this.prisma.sponsorLead.update({ where: { id }, data });
  }
  
  getDeliverables(eventId: string) {
    // Deliverables belong to a sponsor which belongs to eventId
    return this.prisma.sponsorDeliverable.findMany({ 
      where: { sponsor: { eventId } },
      include: { sponsor: true }
    });
  }
  createDeliverable(data: any) {
    return this.prisma.sponsorDeliverable.create({ data });
  }
  updateDeliverable(id: string, data: any) {
    return this.prisma.sponsorDeliverable.update({ where: { id }, data });
  }
}
"""

crm_module = """import { Module } from '@nestjs/common';
import { CrmController } from './crm.controller';
import { CrmService } from './crm.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [CrmController],
  providers: [CrmService],
})
export class CrmModule {}
"""

with open("backend/src/crm/crm.controller.ts", "w") as f: f.write(crm_controller)
with open("backend/src/crm/crm.service.ts", "w") as f: f.write(crm_service)
with open("backend/src/crm/crm.module.ts", "w") as f: f.write(crm_module)

print("Backend modules created.")
