import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Req } from "@nestjs/common";
import { EventsService } from "./events.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@Controller("events")
export class EventsController {
  constructor(private eventsService: EventsService) {}

  @Get()
  findAll(@Query() query: { category?: string; status?: string; search?: string; location?: string; date?: string }) {
    return this.eventsService.findAll(query);
  }

  @Get("organizer/stats")
  @UseGuards(JwtAuthGuard)
  getOrganizerStats(@Req() req: any) {
    return this.eventsService.getOrganizerStats(req.user.id);
  }

  @Get("slug/:slug")
  findBySlug(@Param("slug") slug: string) {
    return this.eventsService.findBySlug(slug);
  }

  @Get("upload-signature")
  @UseGuards(JwtAuthGuard)
  getUploadSignature() {
    return this.eventsService.getUploadSignature();
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.eventsService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Req() req: any, @Body() body: any) {
    return this.eventsService.create(req.user.id, body);
  }

  @Put(":id")
  @UseGuards(JwtAuthGuard)
  update(@Param("id") id: string, @Req() req: any, @Body() body: any) {
    return this.eventsService.update(id, req.user.id, body);
  }

  @Delete(":id")
  @UseGuards(JwtAuthGuard)
  remove(@Param("id") id: string, @Req() req: any) {
    return this.eventsService.remove(id, req.user.id);
  }
}


