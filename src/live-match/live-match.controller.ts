import { Controller, Get, Param } from '@nestjs/common';
import { LiveMatchService } from './live-match.service';
import { ApiMessage, ApiResponseDto } from 'src/common';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('live-match')
@Controller('live-match')
export class LiveMatchController {

    constructor(private readonly liveMatchService: LiveMatchService) { }

    @Get('/:eventId')
    async getEventLiveMatch(@Param('eventId') eventId: string) {
        try {
            const liveMatchData = await this.liveMatchService.getEventLiveMatch(eventId);
            return new ApiResponseDto(ApiMessage.SUCCESS, liveMatchData);
        } catch (error) {
            return new ApiResponseDto(ApiMessage.ERROR, 'Something went wrong');
        }
    }

}
