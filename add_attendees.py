import re

with open('backend/src/events/events.controller.ts', 'r', encoding='utf-8') as f:
    c = f.read()

if "getEventAttendees" not in c:
    c = c.replace(
        "/* "?"? Manage Events "?"? */",
        "/* "?"? Manage Events "?"? */\n  @Get(':id/attendees')\n  @UseGuards(JwtAuthGuard, RolesGuard)\n  @Roles('organizer', 'admin')\n  async getEventAttendees(@Param('id') id: string) {\n    return this.eventsService.getAttendees(id);\n  }\n"
    )

with open('backend/src/events/events.controller.ts', 'w', encoding='utf-8') as f:
    f.write(c)

with open('backend/src/events/events.service.ts', 'r', encoding='utf-8') as f:
    s = f.read()

if "async getAttendees" not in s:
    s = s.replace(
        "async update(id: string",
        "async getAttendees(id: string) {\n    return this.prisma.registration.findMany({ where: { eventId: id }, include: { user: { select: { name: true, email: true } }, ticketTier: true } });\n  }\n\n  async update(id: string"
    )

with open('backend/src/events/events.service.ts', 'w', encoding='utf-8') as f:
    f.write(s)

print("Attendees endpoint added")
