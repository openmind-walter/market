import { BadRequestException, Controller, Get, Param, Query, Req } from '@nestjs/common';
import { ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ApiMessage, ApiResponseDto } from 'src/common';
import { NavigationService } from './services/navigation.service';
import { EventMarketFilter } from './dto/eventMarketFilter';
import { UserSession } from 'src/models/session';


@ApiTags('Navigation')
@Controller('navigation')
export class NavigationController {
  constructor(private navigationService: NavigationService) { }
  @Get('sports')
  async getSports( @Req() req: Request & { user?: UserSession }) {
    try {
      const userSession = req?.user;
      const data = await this.navigationService.getSports( userSession );
      return new ApiResponseDto(ApiMessage.SUCCESS, data);
    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }
  }


  @Get('sports/:id')
  async getSport(@Param('id') id: string) {
    try {
      const data = await this.navigationService.getSport(id);
      return new ApiResponseDto(ApiMessage.SUCCESS, data);
    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }
  }

  @Get('group/:id')
  async getGroup(@Param('id') id: string) {
    try {
      const data = await await this.navigationService.getGroup(id);
      return new ApiResponseDto(ApiMessage.SUCCESS, data);
    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }

  }

  @Get('event/:id')
  async getEvent(@Param('id') id: string) {
    try {
      const data = await await this.navigationService.getEvent(id);
      return new ApiResponseDto(ApiMessage.SUCCESS, data);
    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }

  }



  @Get('event-market/:id')
  async getEventMarket(@Param('id') id: string, @Query() eventMarketFilter: EventMarketFilter) {
    try {
      const data = await await this.navigationService.getEventMarkets(id, eventMarketFilter?.local);
      return new ApiResponseDto(ApiMessage.SUCCESS, data);
    } catch (err) {
      return err.status==404? new ApiResponseDto(ApiMessage.FAILURE,err.message) :new ApiResponseDto(ApiMessage.ERROR,'Something went wrong');
    }

  }

  @Get('search')
  @ApiQuery({ name: 'page', required: true, type: Number, description: 'Page number', example: 1 })
  @ApiQuery({ name: 'size', required: true, type: Number, description: 'Page size', example: 20 })
  @ApiQuery({ name: 'keyword', required: false, type: String, description: 'Search keyword' })
  @ApiQuery({ name: 'eventTypeIds', required: false, type: String, description: 'event Type Ids separeted by ,' })
  @ApiResponse({ status: 200, description: 'Search successful.', type: ApiResponseDto })
  @ApiResponse({ status: 500, description: 'Something went wrong.' })
  async getSearchEventsRace(
    @Query('page') page: number ,
    @Query('size') size: number, 
    @Query('keyword') keyword: string ,
    @Query('eventTypeIds') eventTypeIds: string
  ) {
    if (Number(page)<= 0) {
      throw new BadRequestException('Page must be a positive number.');
    }
    if ((Number(size)  <= 0)) {
      throw new BadRequestException('Size must be a positive number.');
    }
    if (!keyword.trim()) {
      return new ApiResponseDto(ApiMessage.SUCCESS, []);  
    }

    try {
      const response = await this.navigationService.searchEventsRace(Number(page), Number(size), keyword,eventTypeIds);
      return new ApiResponseDto(ApiMessage.SUCCESS, response);
    } catch (err) {
      return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
    }
  }
}
