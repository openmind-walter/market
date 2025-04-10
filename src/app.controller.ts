import { Controller, Get, Headers, Req } from '@nestjs/common';
import { UserSession } from './models/session';
import { LoggerService } from './common';

@Controller()
export class AppController {
  constructor(private logger: LoggerService) { }

  @Get()
  getHello() {
    return;
  }

  @Get('x-client')
  getClientIp(
    @Headers() headers: any,
    @Req() req: Request & { user?: UserSession, userIP?: string | string[] }
  ) {
    return req?.userIP || null;
  }
}