import { Controller, Get, Param, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { BmCofigService } from './bm-config.service';
import { ApiMessage, ApiResponseDto } from 'src/common';
import { UserSession } from 'src/models/session';
@ApiTags('Manual bookmaker fancy ')
@Controller('manual')
export class MnBmFancyController {

    constructor(private bmCofigService: BmCofigService) { }


      @Get('bm-config')
      async getBMsConfig( @Req() req: Request & { user?: UserSession }) {
        try {
          const userSession = req?.user;
          const response = await this.bmCofigService.getBmConfigOfWL( userSession.session_domain_id)
          return new ApiResponseDto(ApiMessage.SUCCESS, response);
        } catch (err) {
          return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
        }
      }


      @Get('bm-config-event-type/:eventTypeId')
      async getBMsConfigOfEventType(
         @Param('eventTypeId') eventTypeId: number, @Req() req: Request & { user?: UserSession }) {
        try {
          const userSession = req?.user;
          const response = await this.bmCofigService.getBmConfigOfWLByEventTypeId(eventTypeId, userSession.session_domain_id)
          return new ApiResponseDto(ApiMessage.SUCCESS, response);
        } catch (err) {
          return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
        }
      }


}
