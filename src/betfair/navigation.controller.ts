import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ApiMessage, ApiResponseDto } from 'src/common';
import { NavigationService } from './services/navigation.service';
import { EventMarketFilter } from './dto/eventMarketFilter';


@ApiTags('Navigation')
@Controller('navigation')
export class NavigationController {
  constructor(private navigationService: NavigationService) { }
  @Get('sports')
  async getSports() {
    try {
      const data = await this.navigationService.getSports();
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
}
