import { Body, Controller, Get, Param,  Put } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ApiMessage, ApiResponseDto } from 'src/common';
import { GetBookmakerMarketParams } from './dto/get.bm.params.dto';
import { UpdateBookmakerStatusDto } from './dto/update.bm.status.dto';
import { UpdateBookmakerOddsListDto } from './dto/update.bm.odds.dto';
import { ManualBookmakerService } from './services/manual.bm.service';
import { BookMakerSettleDto } from './dto/settle.dto';

@ApiTags('Manual Bookmaker market')
@Controller('mn-bm')
export class ManaulBmController {

  constructor(private manualBMService: ManualBookmakerService) { }


  @Get('/:eventId/:internalMarketId/:whiteLabelId')
  @ApiOperation({ summary: 'Get Bookmaker Market by Event, Market, and White Label ID' })
  @ApiParam({ name: 'eventId', required: true, type: String })
  @ApiParam({ name: 'internalMarketId', required: true, type: String })
  @ApiParam({ name: 'whiteLabelId', required: true, type: String })
  @ApiResponse({ status: 200, description: 'Bookmaker market retrieved successfully' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async getBookmakerMarket(
    @Param() params: GetBookmakerMarketParams,
  ) {
    try {
      const { eventId, internalMarketId, whiteLabelId } = params;
      const result = await this.manualBMService.getBookmakerMarket(internalMarketId, eventId, Number(whiteLabelId))
      return new ApiResponseDto(ApiMessage.SUCCESS, result);

    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }
  }



  @Put('/status/:eventId/:internalMarketId/:whiteLabelId')
  @ApiOperation({ summary: 'update Bookmaker Market status' })
  @ApiParam({ name: 'eventId', required: true, type: String })
  @ApiParam({ name: 'internalMarketId', required: true, type: String })
  @ApiParam({ name: 'whiteLabelId', required: true, type: String })
  @ApiResponse({
    status: 200,
    description: 'Bookmaker market retrieved successfully',
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async updateBookmakerStatus(
    @Param() params: GetBookmakerMarketParams,
    @Body() body: UpdateBookmakerStatusDto,
  ) {
    try {
      const { eventId, internalMarketId, whiteLabelId } = params;
      const { status } = body;
      const result = await this.manualBMService.updateStatus(
        internalMarketId,
        eventId,
        whiteLabelId,
        status,
      );
      return new ApiResponseDto(ApiMessage.SUCCESS, result);
    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }
  }

  @Put('/odds/:eventId/:internalMarketId/:whiteLabelId')
  @ApiOperation({ summary: 'update Bookmaker Market odds' })
  @ApiParam({ name: 'eventId', required: true, type: String })
  @ApiParam({ name: 'internalMarketId', required: true, type: String })
  @ApiParam({ name: 'whiteLabelId', required: true, type: String })
  @ApiResponse({
    status: 200,
    description: 'Bookmaker market retrieved successfully',
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async updateBookmakerOdds(
    @Param() params: GetBookmakerMarketParams,
    @Body() body: UpdateBookmakerOddsListDto,
  ) {
    try {
      const { eventId, internalMarketId, whiteLabelId } = params;

      const result = await this.manualBMService.updateOdds(
        internalMarketId,
        eventId,
        Number(whiteLabelId),
        body,
      );
      return new ApiResponseDto(ApiMessage.SUCCESS, result);
    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }
  }


   @Put('/void/:eventId/:internalMarketId/:whiteLabelId')
  @ApiOperation({ summary: 'void Bookmaker Market ' })
  @ApiParam({ name: 'eventId', required: true, type: String })
  @ApiParam({ name: 'internalMarketId', required: true, type: String })
  @ApiParam({ name: 'whiteLabelId', required: true, type: String })
  @ApiResponse({
    status: 200,
    description: 'Bookmaker market retrieved successfully',
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async voidBookmakerMarket(@Param() params: GetBookmakerMarketParams) {
    try {
      const { eventId, internalMarketId, whiteLabelId } = params;

      const result = await this.manualBMService.voidBookmakerMarket(
        internalMarketId,
        eventId,
        Number(whiteLabelId),
      );
      return new ApiResponseDto(ApiMessage.SUCCESS, result);
    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }
  }

  @Put('/settle/:eventId/:internalMarketId/:whiteLabelId')
  @ApiOperation({ summary: 'settle Bookmaker Market' })
  @ApiParam({ name: 'eventId', required: true, type: String })
  @ApiParam({ name: 'internalMarketId', required: true, type: String })
  @ApiParam({ name: 'whiteLabelId', required: true, type: String })
  @ApiResponse({
    status: 200,
    description: 'Bookmaker   settled  market retrieved successfully',
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async settleBookmakerMarket(
    @Param() params: GetBookmakerMarketParams,
    @Body() body: BookMakerSettleDto,
  ) {
    try {
      const { eventId, internalMarketId, whiteLabelId } = params;

      const result = await this.manualBMService.settleBookmakerMarket(
        internalMarketId,
        eventId,
        Number(whiteLabelId),
        body,
      );
      return new ApiResponseDto(ApiMessage.SUCCESS, result);
    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }
  }



}
