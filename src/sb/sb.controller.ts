import { Controller, Get, Param, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ApiMessage, ApiResponseDto } from 'src/common';
import { FancyService } from './fancy.service';
import { BookMakerService } from './bookmaker.service';
import { UserSession } from 'src/models/session';


@ApiTags('SB')
@Controller('sb')
export class SbController {

    constructor(private fancyService: FancyService, private bookMakerService: BookMakerService) { }

    @Get('events')
    async getEvents() {
        try {
            const data = await this.fancyService.getEvents();
            return new ApiResponseDto(ApiMessage.SUCCESS, data ?? []);
        } catch (err) {
            return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong')
        }
    }




    @Get('bm-fancy/event/:event_id')
    async getBookmakerFancy(@Param('event_id') event_id: string, @Req() req: Request & { user?: UserSession },) {
        try {
            const userSession = req?.user;
            const fancy = await this.fancyService.getFancyEvent(event_id, userSession?.session_domain_id);
            const bookmaker = await this.bookMakerService.getBookMakerEvent(event_id, userSession?.session_domain_id);
            const data = { bookmaker, fancy }
            return new ApiResponseDto(ApiMessage.SUCCESS, data ?? []);
        } catch (err) {
            return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong')
        }
    }



    @Get('fancy/event/:event_id')
    async getFancy(@Param('event_id') event_id: string, @Req() req: Request & { user?: UserSession },) {
        try {
            const userSession = req?.user;
            const data = await this.fancyService.getFancyEvent(event_id, userSession?.session_domain_id);
            return new ApiResponseDto(ApiMessage.SUCCESS, data ?? []);
        } catch (err) {
            return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong')
        }
    }

    @Get('bm/event/:event_id')
    async getBookMakerEvent(@Param('event_id') event_id: string, @Req() req: Request & { user?: UserSession },) {
        try {
            const userSession = req?.user;
            const data = await this.bookMakerService.getBookMakerEvent(event_id, userSession?.session_domain_id);
            return new ApiResponseDto(ApiMessage.SUCCESS, data ?? []);
        } catch (err) {
            console.error(err)
        }
    }


    @Get('bm/market/:event_id/:provider_id')
    async getBookmakerMarket(@Param('event_id') event_id: string, @Param('provider_id') provider_id: string, @Req() req: Request & { user?: UserSession },) {
        try {
            const userSession = req?.user;
            const data = await this.bookMakerService.getMarket(event_id, provider_id, userSession?.session_domain_id);
            return new ApiResponseDto(ApiMessage.SUCCESS, data ?? []);
        } catch (err) {
            return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong')
        }
    }

    @Get('fancy/market/:event_id/:provider_id')
    async getBFancyMarket(@Param('event_id') event_id: string, @Param('provider_id') provider_id: string, @Req() req: Request & { user?: UserSession },) {
        try {
            const userSession = req?.user;
            const data = await this.fancyService.getMarket(event_id, provider_id, userSession?.session_domain_id);
            return new ApiResponseDto(ApiMessage.SUCCESS, data ?? []);
        } catch (err) {
            return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong')
        }
    }


}
