import { Body, Controller, Get, HttpException, HttpStatus, Param, Post, Put, Req } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ManualMarketService } from './services/manual.market.service';
import { ApiMessage, ApiResponseDto } from 'src/common';
import { UpdateMarketApiStatusDto } from './dto/update.market.api.status.dto';
import { CreateManualMarketDto } from './dto/create-market.dto';
import { UpdateMarketBetConfigDto } from './dto/update.market.bet.config.dto';
import { GetBookmakerMarketParams } from './dto/get.bm.params.dto';
import { UpdateBookmakerStatusDto } from './dto/update.bm.status.dto';
import { UpdateBookmakerOddsListDto } from './dto/update.bm.odds.dto';

@ApiTags('Manual Market')
@Controller('mn-market')
export class MnBmFancyController {

  constructor(private marketService: ManualMarketService) { }


  @Get('/all/:marketType/:wl')
  @ApiOperation({
    summary: 'Get manual market by market type, and white label ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Manual market data retrieved',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request',
    type: ApiResponseDto,
  })
  async getAllManualMarket(
    @Param('marketType') marketType: 'FANCY' | 'BOOKMAKER',
    @Param('wl') whiteLabelId: string,
  ) {
    try {
      if (marketType !== 'FANCY' && marketType !== 'BOOKMAKER') {
        return new HttpException(
          new ApiResponseDto(ApiMessage.ERROR, 'Invalid marketType'),
          HttpStatus.BAD_REQUEST,
        );
      }
      const parsedWhiteLabelId = Number(whiteLabelId);
      if (isNaN(parsedWhiteLabelId) || parsedWhiteLabelId <= 0) {
        return new HttpException(
          new ApiResponseDto(ApiMessage.ERROR, 'Invalid whiteLabelId'),
          HttpStatus.BAD_REQUEST,
        );
      }
      const result = await this.marketService.getAllManualMarkets(
        marketType,
        whiteLabelId,
      );
      return new ApiResponseDto(ApiMessage.SUCCESS, result);
    } catch (err: any) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }
  }


  @Get('/:status/:marketType/:wl')
  @ApiOperation({ summary: 'Get manual market by status, market type, and white label ID' })
  @ApiResponse({
    status: 200,
    description: 'Manual market data retrieved',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request',
    type: ApiResponseDto,
  })
  @ApiParam({
    name: 'status',
    enum: ['ACTIVE', 'CLOSED'],
    required: true,
    description: "Market status ('ACTIVE' or 'CLOSED')",
  })
  @ApiParam({
    name: 'marketType',
    enum: ['FANCY', 'BOOKMAKER'],
    required: true,
    description: "Market type ('FANCY' or 'BOOKMAKER')",
  })
  @ApiParam({
    name: 'wl',
    required: true,
    description: 'White label ID (number)',
    type: String,
  })
  async getManualMarket(
    @Param('status') status: 'ACTIVE' | 'CLOSED',
    @Param('marketType') marketType: 'FANCY' | 'BOOKMAKER',
    @Param('wl') whiteLabelId: string,
  ) {
    try {
      if (status !== 'ACTIVE' && status !== 'CLOSED') {
        return new HttpException(
          new ApiResponseDto(ApiMessage.ERROR, 'Invalid status'),
          HttpStatus.BAD_REQUEST,
        );
      }
      if (marketType !== 'FANCY' && marketType !== 'BOOKMAKER') {
        throw new HttpException(
          new ApiResponseDto(ApiMessage.ERROR, 'Invalid marketType'),
          HttpStatus.BAD_REQUEST,
        );
      }
      const parsedWhiteLabelId = Number(whiteLabelId);
      if (isNaN(parsedWhiteLabelId) || parsedWhiteLabelId <= 0) {
        return new HttpException(
          new ApiResponseDto(ApiMessage.ERROR, 'Invalid whiteLabelId'),
          HttpStatus.BAD_REQUEST,
        );
      }
      const result = await this.marketService.getManualMarkets(status, marketType, whiteLabelId);
      return new ApiResponseDto(ApiMessage.SUCCESS, result);
    } catch (err: any) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }
  }



  @Put('api-status')
  @ApiOperation({ summary: 'Update  manual market API status' })
  @ApiBody({
    type: UpdateMarketApiStatusDto,
    description: 'Update market API status',
    required: true,
  })
  @ApiResponse({
    status: 200,
    description: 'API status updated',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request',
    type: ApiResponseDto,
  })
  async updateMarketBetStatus(
    @Body() dto: UpdateMarketApiStatusDto,
  ) {
    try {
      const result = await this.marketService.updateMarketAPIStatus(
        dto
      );
      return new ApiResponseDto(ApiMessage.SUCCESS, result);
    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }
  }

  @Put('api-configs')
  @ApiOperation({ summary: 'Update manual market bet config' })
  @ApiBody({
    type: UpdateMarketBetConfigDto,
    description: 'Update market bet configuration',
    required: true,
  })
  @ApiResponse({
    status: 200,
    description: 'Market bet config updated',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request',
    type: ApiResponseDto,
  })
  async updateMarketAPIConfig(
    @Body() configs: UpdateMarketBetConfigDto,
  ) {
    try {
      const result = await this.marketService.updateMarketBetConfig(configs);
      return new ApiResponseDto(ApiMessage.SUCCESS, result);
    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }
  }

  @Post()
  @ApiOperation({ summary: 'Create a new  manual market' })
  @ApiBody({
    type: CreateManualMarketDto,
    description: 'manual market data',
    required: true,
  })
  @ApiResponse({
    status: 201,
    description: 'manual market created',
    type: ApiResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request',
    type: ApiResponseDto,
  })
  async createMarket(@Body() dto: CreateManualMarketDto) {
    try {
      const result = await this.marketService.createMarket(dto);
      return new ApiResponseDto(ApiMessage.SUCCESS, result);
    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }
  }

  @Get('/create-filters')
  async getMarketFilter() {
    try {
      const result = await this.marketService.getCreateMarketFilters();
      return new ApiResponseDto(ApiMessage.SUCCESS, result);
    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }
  }



}
