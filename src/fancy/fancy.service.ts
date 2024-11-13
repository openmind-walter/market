import { Injectable } from '@nestjs/common';
import { LoggerService } from 'src/common/logger.service';
import axios from 'axios';
import { RedisMultiService } from 'src/redis/redis.multi.service';
import { CachedKeys } from 'src/utlities';
import configuration from 'src/configuration';
import { ConfigService } from '@nestjs/config';
import { FancyMarketUpdateDto } from './dto/fancy.market.update.dto ';


@Injectable()
export class FancyService {
    constructor(private configService: ConfigService, private redisMutiService: RedisMultiService, private logger: LoggerService) { }
    async getFanciesEvents() {
        try {
            return (await axios.get(`${this.configService.get('SB_REST_URL')}/fancy/events`))?.data?.data;

        }
        catch (error) {
            this.logger.error(`Get fancy events: ${error.message}`, FancyService.name);

        }
    }
    async getFancyEvent(eventId: string) {
        try {
            const cahedFancyEvent = await this.redisMutiService.get(configuration.redis.client.clientBackEnd, CachedKeys.getFacnyEvent(eventId));

            if (cahedFancyEvent) {
                const fancyeventData = JSON.parse(cahedFancyEvent);
                if (fancyeventData) {
                    return Array.isArray(fancyeventData?.markets) && fancyeventData?.markets
                        .map(market => FancyMarketUpdateDto.fromFancyEventMarket(market));
                };
            }
            const fancyEvent = await axios.get(`${this.configService.get('SB_REST_URL')}/fancy/event-market/${eventId}`);
            return (fancyEvent?.data?.message == "Success") ? fancyEvent?.data?.data : null
        }
        catch (error) {

            this.logger.error(`Get fancy event: ${error.message}`, FancyService.name);

        }
    }



}
