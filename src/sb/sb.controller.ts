import { Controller, Get, Param, Query, Req, UsePipes, ValidationPipe } from '@nestjs/common';
import { ApiExtraModels, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ApiMessage, ApiResponseDto } from 'src/common';
import { FancyService } from './fancy.service';
import { BookMakerService } from './bookmaker.service';
import { UserSession } from 'src/models/session';
import { getSbMarketParam } from 'src/models/sb.marketParam';
import { MarketQueryDto } from './dto/marketQueryDto';


@ApiTags('SB')
@Controller('sb')
export class SbController {

    constructor(private fancyService: FancyService, private bookMakerService: BookMakerService) { }

    @ApiParam({
        name: 'sb_type',
        description: 'The type of sportsbook. Allowed values are "bookmaker" or "fancy".',
        required: true,
        example: 'bookmaker',
        schema: {
            type: 'string',
            enum: ['bookmaker', 'fancy'],
        },
    })
    @Get('active-events/:sb_type')
    async getEvents(@Param('sb_type') sb_type: 'bookmaker' | 'fancy') {
        try {
            const data = await this.fancyService.getActiveEvents(sb_type);
            return new ApiResponseDto(ApiMessage.SUCCESS, data ?? []);
        } catch (err) {
            return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
        }
    }




    @Get('bm-fancy/event/:event_id')
    async getBookmakerFancy(@Param('event_id') event_id: string, @Req() req: Request & { user?: UserSession }, @Query('wl') wl?: string, @Query('skipAutoBF') skipAutoBF?: boolean) {
        try {
            const userSession = req?.user;
            console.log('===>', wl ?? userSession?.session_domain_id, userSession?.session_domain_id)
            const fancy = await this.fancyService.getFancyEvent(event_id, wl ?? userSession?.session_domain_id);
            const bookmaker = await this.bookMakerService.getBookMakerEvent(event_id, wl ?? userSession?.session_domain_id, true, skipAutoBF);
            const data = { bookmaker, fancy }
            return new ApiResponseDto(ApiMessage.SUCCESS, data ?? []);
        } catch (err) {
            return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong')
        }
    }



    @Get('fancy/event/:event_id')
    async getFancy(@Param('event_id') event_id: string, @Req() req: Request & { user?: UserSession }, @Query('wl') wl?: string) {
        try {
            const userSession = req?.user;
            const data = await this.fancyService.getFancyEvent(event_id, wl ?? userSession?.session_domain_id);
            return new ApiResponseDto(ApiMessage.SUCCESS, data ?? []);
        } catch (err) {
            return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong')
        }
    }

    @Get('bm/event/:event_id')
    async getBookMakerEvent(@Param('event_id') event_id: string, @Req() req: Request & { user?: UserSession }, @Query('wl') wl?: string) {
        try {
            const userSession = req?.user;
            const data = await this.bookMakerService.getBookMakerEvent(event_id, wl ?? userSession?.session_domain_id);
            return new ApiResponseDto(ApiMessage.SUCCESS, data ?? []);
        } catch (err) {
            console.error(err)
        }
    }


    @Get('bm/market/:event_id/:provider_id')
    async getBookmakerMarket(@Param('event_id') event_id: string, @Param('provider_id') provider_id: string, @Req() req: Request & { user?: UserSession }, @Query('wl') wl?: string) {
        try {
            const userSession = req?.user;
            const data = await this.bookMakerService.getMarket(event_id, provider_id, wl ?? userSession?.session_domain_id);
            return new ApiResponseDto(ApiMessage.SUCCESS, data ?? []);
        } catch (err) {
            return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong')
        }
    }

    @Get('fancy/market/:event_id/:provider_id')
    async getBFancyMarket(@Param('event_id') event_id: string, @Param('provider_id') provider_id: string, @Req() req: Request & { user?: UserSession }, @Query('wl') wl?: string) {
        try {
            const userSession = req?.user;
            const data = await this.fancyService.getMarket(event_id, provider_id, wl ?? userSession?.session_domain_id);
            return new ApiResponseDto(ApiMessage.SUCCESS, data ?? []);
        } catch (err) {
            return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong')
        }
    }

    @ApiExtraModels(MarketQueryDto)
    @ApiQuery({
        name: 'ids',
        description: 'A comma-separated list of market IDs in the format <descriptionPrefix>_<eventId>_<providerId>',
        required: true,
        example: 'fancy_123_456,bookmaker_789_101',
        schema: {
            type: 'string',
            pattern: '^([a-zA-Z]+_\\d+_\\d+,)*([a-zA-Z]+_\\d+_\\d+)$',
        },
    })
    @UsePipes(new ValidationPipe({ transform: true }))
    @Get('markets')
    async getMarkets(@Query() query: MarketQueryDto, @Req() req: Request & { user?: UserSession }) {
        try {
            const marketParams = getSbMarketParam(query.ids);
            if (marketParams.length == 0) {
                return new ApiResponseDto(ApiMessage.ERROR, 'Invalid marketids')
            }
            const fancyMarketParms = marketParams.filter(m => m.descriptionPrefix?.toLocaleLowerCase().trim() == 'fancy');
            const bookmakerMarketParms = marketParams.filter(m => m.descriptionPrefix?.toLocaleLowerCase().trim() == 'bookmaker');
            const userSession = req?.user;

            const bookmakerMarkets = await Promise.all(bookmakerMarketParms.map(async m =>
                this.bookMakerService.getMarket(m.eventId, m.providerId, userSession?.session_domain_id)
            ));
            const fancyMarkets = await Promise.all(fancyMarketParms.map(async m =>
                this.fancyService.getMarket(m.eventId, m.providerId, userSession?.session_domain_id)
            ));
            const data = [...bookmakerMarkets, ...fancyMarkets]?.filter(Boolean);
            return new ApiResponseDto(ApiMessage.SUCCESS, data ?? []);
        } catch (err) {
            return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong')
        }
    }


}


