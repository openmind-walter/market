import { BadRequestException, Body, Controller, Get, Param, Put, ValidationPipe } from '@nestjs/common';
import { ApiBody, ApiParam, ApiTags } from '@nestjs/swagger';

import { FancyService } from './fancy.service';
import { FancyMarketUpdateDto } from './dto/fancy.market.update.dto ';
import { ApiMessage, ApiResponseDto } from 'src/common';


@ApiTags('Fancy')
@Controller('sb')
export class FanancyController {

    constructor(private fancyService: FancyService) { }

    @Get('/fancy/events')
    async getFancies() {
        try {
            const data = await this.fancyService.getFanciesEvents();

            return new ApiResponseDto(ApiMessage.SUCCESS, data ?? []);
        } catch (err) {
            return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong')
        }
    }

    @Get('/fancy/event-market/:event_id')
    async getFancy(@Param('event_id') event_id: string) {
        try {
            const data = await this.fancyService.getFancyEvent(event_id);
            return new ApiResponseDto(ApiMessage.SUCCESS, data ?? []);
        } catch (err) {
            return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong')
        }
    }






}
