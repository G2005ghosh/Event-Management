import { Controller, Get, Put, Body, Param } from '@nestjs/common';
import { PortalService } from './portal.service';

@Controller('portal')
export class PortalController {
  constructor(private portalService: PortalService) {}

  @Get('vendor/:token')
  async getVendorPortal(@Param('token') token: string) {
    return this.portalService.getVendorByToken(token);
  }

  @Put('vendor/:token')
  async updateVendorPortal(@Param('token') token: string, @Body() body: any) {
    return this.portalService.updateVendorByToken(token, body);
  }

  @Get('sponsor/:token')
  async getSponsorPortal(@Param('token') token: string) {
    return this.portalService.getSponsorByToken(token);
  }

  @Put('sponsor/:token')
  async updateSponsorPortal(@Param('token') token: string, @Body() body: any) {
    return this.portalService.updateSponsorByToken(token, body);
  }
}
