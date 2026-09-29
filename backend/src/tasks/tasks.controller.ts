import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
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
