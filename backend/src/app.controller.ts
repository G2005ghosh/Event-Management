import { Controller, Get, Param, Res, NotFoundException } from '@nestjs/common';
import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';
import type { Response } from 'express';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private prisma: PrismaService
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('public/certificates/:registrationId')
  async getCertificate(@Param('registrationId') id: string, @Res() res: Response) {
    const reg = await this.prisma.registration.findUnique({
      where: { id },
      include: { user: true, event: true }
    });

    if (!reg || !reg.checkedInAt) {
      throw new NotFoundException("Certificate not available. Attendee has not checked in.");
    }

    const html = `
      <html>
        <head>
          <title>Certificate of Participation</title>
          <style>
            body { font-family: 'Georgia', serif; display: flex; justify-content: center; align-items: center; height: 100vh; background: #f1f5f9; margin: 0; }
            .cert-box { border: 20px solid #1e293b; background: white; padding: 40px; text-align: center; width: 800px; height: 500px; position: relative; box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1); }
            .header { color: #4338ca; font-size: 42px; font-weight: bold; margin-bottom: 20px; text-transform: uppercase; letter-spacing: 2px; }
            .certify { font-size: 20px; color: #64748b; margin-bottom: 30px; }
            .name { font-size: 48px; color: #0f172a; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; margin: 0 100px 30px; font-style: italic; }
            .event { font-size: 24px; color: #334155; font-weight: bold; margin-top: 30px; }
            .date { margin-top: 40px; font-size: 16px; color: #94a3b8; }
            .badge { position: absolute; bottom: 40px; right: 40px; width: 100px; height: 100px; background: #fbbf24; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 12px; border: 4px dashed white; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); }
          </style>
        </head>
        <body>
          <div class="cert-box">
            <div class="header">Certificate of Participation</div>
            <div class="certify">This is to proudly certify that</div>
            <div class="name">${reg.user.name}</div>
            <div class="certify">has successfully participated in the event</div>
            <div class="event">${reg.event.title}</div>
            <div class="date">Issued on: ${new Date().toISOString().split('T')[0]}</div>
            <div class="badge">OFFICIAL<br/>PARTICIPANT</div>
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `;
    res.type('text/html').send(html);
  }
}
