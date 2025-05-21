import { Controller, Get, Param, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { BmCofigService } from './bm-config.service';
import { ApiMessage, ApiResponseDto } from 'src/common';

@ApiTags('Manual bookmaker fancy ')
@Controller('mn-bm-fancy')
export class MnBmFancyController {

  constructor(private bmCofigService: BmCofigService) { }


  @Get('markets/:whiteLabelId')
  async getBMsConfig(@Param('whiteLabelId') whiteLabelId: number) {
    try {
      const response = await this.bmCofigService.getBmConfigOfWL(whiteLabelId)
      return new ApiResponseDto(ApiMessage.SUCCESS, response);
    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }
  }


  @Get('markets-event-type/:whiteLabelId/:eventTypeId')
  async getBMsConfigOfEventType(
    @Param('eventTypeId') eventTypeId: number, @Param('whiteLabelId') whiteLabelId: number) {
    try {
      const response = await this.bmCofigService.getBmConfigOfWLByEventTypeId(eventTypeId, whiteLabelId)
      return new ApiResponseDto(ApiMessage.SUCCESS, response);
    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }
  }


}
