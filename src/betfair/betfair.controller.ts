import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
  UsePipes,
  ValidationPipe
} from '@nestjs/common';

import { ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ApiMessage, ApiResponseDto } from 'src/common';
import { GetSportsMatchOddsAndWinHighlightsQueryDto } from './dto/getMarkets';
import { MarketCatalogService } from './services/market-catalog.service';
import { MarketStatusFilter } from './dto/marketStatusFilter';
import { OrderService } from './services/order.service';
import { UserSession } from 'src/models/session';
import { Localefilter } from './dto/localetFilter';
import { GetSettledOrderDto } from './dto/getSettledOrderDto';
import { BetStatus } from 'src/models';

@ApiTags('Betfair')
@Controller('bf')
export class BetfairController {
  constructor(
    private marketCatalogService: MarketCatalogService,
    private orderService: OrderService
  ) { }

  @Get('currency/:targetCurrency')
  async getCurrency(@Param('targetCurrency') targetCurrency: string) {
    try {
      const response = await this.marketCatalogService.getCurrencyRate(targetCurrency)
      return new ApiResponseDto(response ? ApiMessage.SUCCESS : 'Currency not supported', response);
    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }
  }

  /**
 * Retrieves the market catalogue for aspecific market IDs.
 *
 * @param marketIds The IDs of the market.
 * @param locale Optional. The locale of the market.
 * @returns The market catalogue for the specified market ID.
 */
  @Get('market_status')
  async getMarkets(@Query() marketStatusFilter: MarketStatusFilter) {
    try {
      const idArray = marketStatusFilter.ids ? marketStatusFilter.ids.split(',').map((id) => id) : [];
      if (idArray.length === 0) {
        throw new NotFoundException('No valid IDs provided');
      }
      const items = await this.marketCatalogService.getMarketsStatus(idArray, marketStatusFilter?.locale);
      if (!items) {
        throw new NotFoundException(`Market with IDs not found`);
      }
      return new ApiResponseDto(ApiMessage.SUCCESS, items);
    } catch (err) {
      return err.status == 404 ? new ApiResponseDto(ApiMessage.FAILURE, err.message) : new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }
  }



  @Get('event-markets/:eventId')
  async getMarketByEvent(@Param('eventId') eventId: string, @Query() locaFilter?: Localefilter) {
    try {
      const response = await this.marketCatalogService.getMarketByEvent(eventId, locaFilter?.locale)
      return new ApiResponseDto(ApiMessage.SUCCESS, response);
    }
    catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }
  }



  @Get('in-play-markets')
  @ApiQuery({
    name: 'maxResults',
    required: false,
    description: 'Maximum number of results to return',
    type: Number,
  })
  @ApiQuery({
    name: 'eventTypeIds',
    required: false,
    description: 'eventTypeIds',
    type: Number,
  })
  async getInPlay(@Query('eventTypeIds') eventTypeIds: string, @Query() locaFilter?: Localefilter,
    @Query('maxResults', new DefaultValuePipe(100), ParseIntPipe) maxResults?: number) {

    try {

      const response = await this.marketCatalogService.getInPlayMarkets(eventTypeIds, locaFilter?.locale, maxResults)
      return new ApiResponseDto(ApiMessage.SUCCESS, response);
    }
    catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }

  }


  @Get('match-odds-markets/:eventTypeId')
  @ApiParam({ name: 'eventTypeId', required: true, description: 'The ID of the event type' })
  @ApiQuery({ name: 'maxResults', required: false, description: 'Maximum number of results to return', type: Number })
  async getMatchOddsMarketByEventType(@Param('eventTypeId') eventTypeId: string, @Query('maxResults', new DefaultValuePipe(10), ParseIntPipe) maxResults?: number, @Query() locaFilter?: Localefilter) {
    try {
      const response = await this.marketCatalogService.getMatchOddsMarketByEventType(eventTypeId, maxResults, locaFilter?.locale)
      return new ApiResponseDto(ApiMessage.SUCCESS, response);
    }
    catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }

  }


  /**
    * Retrieves cached market catalogs from Redis.
    * @param local Locale for the request.
    * @returns A list of market catalogs.
    */

  @Get('sportsMatchOddsAndWinHighlights')
  @UsePipes(new ValidationPipe({ transform: true }))
  async getSportsMatchOddsAndWinHighlights(
    @Query() dto: GetSportsMatchOddsAndWinHighlightsQueryDto,
  ) {
    try {
      const response =
        await this.marketCatalogService.getSportsMatchOddsAndWinHighlights(dto);
      return new ApiResponseDto(ApiMessage.SUCCESS, response);
    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }
  }


  @Get('today-markets')
  @ApiQuery({
    name: 'maxResults',
    required: false,
    description: 'Maximum number of results to return',
    type: Number,
  })
  @ApiQuery({
    name: 'eventTypeIds',
    required: false,
    description: 'eventTypeIds',
    type: Number,
  })
  async getTodayMarkets(@Query('eventTypeIds') eventTypeIds: string, @Query() locaFilter?: Localefilter,
    @Query('maxResults', new DefaultValuePipe(100), ParseIntPipe) maxResults?: number) {
    try {
      const response = await this.marketCatalogService.getTodayMarkets(eventTypeIds, locaFilter.locale, maxResults);
      return new ApiResponseDto(ApiMessage.SUCCESS, response);
    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }
  }


  @Get('tomorrow-markets')
  @ApiQuery({
    name: 'maxResults',
    required: false,
    description: 'Maximum number of results to return',
    type: Number,
  })
  @ApiQuery({
    name: 'eventTypeIds',
    required: false,
    description: 'eventTypeIds',
    type: Number,
  })
  async getTomorrowMarkets(@Query('eventTypeIds') eventTypeIds: string, @Query() locaFilter?: Localefilter,
    @Query('maxResults', new DefaultValuePipe(100), ParseIntPipe) maxResults?: number) {
    try {
      const response = await this.marketCatalogService.getTomorrowMarkets(eventTypeIds, locaFilter?.locale, maxResults);
      return new ApiResponseDto(ApiMessage.SUCCESS, response);
    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }
  }


  @Get('next-race/:eventTypeId')
  async getNextRace(
    @Param('eventTypeId') eventTypeId: number, @Query() locaFilter?: Localefilter) {
    try {
      const response = await this.marketCatalogService.getNextRace(eventTypeId, locaFilter?.locale);
      return new ApiResponseDto(ApiMessage.SUCCESS, response);
    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }
  }

  @Get('current-order')
  async getlistCurrentOrders(
    @Query('marketIds') marketIds: string, @Req() req: Request & { user?: UserSession }) {
    try {
      const userSession = req?.user;
      const response = await this.orderService.getlistCurrentOrders(marketIds, userSession);
      return new ApiResponseDto(ApiMessage.SUCCESS, response);
    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }
  }


  @Get('current-user-order')
  @ApiQuery({ name: 'eventIds', required: false, description: 'Event IDs (optional)' })
  @ApiQuery({ name: 'marketIds', required: false, description: 'Market IDs (optional)' })
  @ApiQuery({ name: 'eventTypeIds', required: false, description: 'Event Type IDs (optional)' })
  @ApiQuery({ name: 'id', required: false, description: 'place bet id' })
  @ApiQuery({ name: 'getFromSource', required: false, description: 'whether to get From source or not' })
  @ApiQuery({ name: 'id', required: false, description: 'place bet id' })
  async getlistCurrentOrdersOfUser(@Req() req: Request & { user?: UserSession }, @Query('eventIds') eventIds?: string,
    @Query('marketIds') marketIds?: string, @Query('eventTypeIds') eventTypeIds?: string, @Query() locaFilter?: Localefilter, @Query('getFromSource') getFromSource?: boolean,) {
    try {
      const userSession = req?.user;
      const response = await this.orderService.getlistCurrentOrdersOfUser(userSession, eventIds, marketIds, eventTypeIds, locaFilter?.locale, getFromSource);
      return new ApiResponseDto(ApiMessage.SUCCESS, response);
    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }
  }


  @Get('current-user-order/:id')
  @ApiOperation({ summary: 'Get current user order by ID' })
  @ApiParam({
    name: 'id',
    required: true,
    description: 'Order (Place Bet) ID',
    type: String,
  })
  @ApiQuery({
    name: 'locale',
    required: false,
    description: 'Optional locale for localization',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully retrieved order',
    type: ApiResponseDto, // Ideally, ApiResponseDto<OrderDto>
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal Server Error',
  })
  async getCurrentUserOrderById(
    @Req() req: Request & { user?: UserSession },
    @Param('id') id: string,
    @Query() locaFilter: Localefilter,
  ) {
    try {
      const userSession = req?.user;
      const response = await this.orderService.getCurrentUserOrderById(
        userSession,
        id,
        locaFilter?.locale,
      );
      return new ApiResponseDto(ApiMessage.SUCCESS, response);
    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }
  }


  @Get('list-market-book')
  @ApiQuery({ name: 'marketIds', required: true, type: String, description: 'Comma-separated list of market IDs' })
  async getListOfMarketBoo(@Query('marketIds') marketIds: string) {
    try {
      const response = await this.orderService.getListOfMarketBook(marketIds);
      return new ApiResponseDto(ApiMessage.SUCCESS, response)
    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong')
    }
  }


  @Get('settled-order')
  @ApiQuery({
    name: 'betIds',
    required: true,
    description: 'The id of the betIds',
  })
  @ApiQuery({
    name: 'customerOrderRefs',
    required: true,
    description: 'Customer order refs',
  })
  @ApiQuery({
    name: 'bf_username',
    required: true,
    description: 'Betfair account user name',
  })
  @ApiQuery({
    name: 'betStatus',
    required: false, // Optional since it defaults to SETTLED
    enum: BetStatus, // Provide enum values in Swagger documentation
    description: 'The status of the bet (SETTLED, LAPSED, CANCELED, VOIDED)',
  })
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
  async getSettledOrder(@Query() query: GetSettledOrderDto) {
    try {
      const { betIds, customerOrderRefs, bf_username, betStatus } = query


      const response = await this.orderService.getSettledOrder(
        betIds,
        customerOrderRefs,
        bf_username,
        betStatus
      )
      return new ApiResponseDto(ApiMessage.SUCCESS, response)

    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong')
    }
  }


  @Post('markets')
  async getOrderMarkets(@Body() body: { marketIds: string[] }) {
    try {
      const idArray = body.marketIds && Array.isArray(body.marketIds) ? body.marketIds : [];
      if (idArray.length === 0) {
        throw new NotFoundException('No valid IDs provided');
      }
      const items = await this.marketCatalogService.fetchOrderMarkets(idArray)
      return new ApiResponseDto(ApiMessage.SUCCESS, items);
    } catch (err) {
      return err.status == 404
        ? new ApiResponseDto(ApiMessage.FAILURE, err.message)
        : new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }
  }



}
