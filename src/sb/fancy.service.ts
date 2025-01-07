import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { LoggerService } from 'src/common/logger.service';
import configuration from 'src/configuration';
import { RedisMultiService } from 'src/redis/redis.multi.service';
import { CachedKeys } from 'src/utlities';
import { FancyMarketUpdateDto } from './dto/fancy.market.update.dto ';


@Injectable()
export class FancyService {
    constructor(private configService: ConfigService, private redisMutiService: RedisMultiService, private logger: LoggerService) { }
    async getFanciesEvents() {
        try {
            return (await axios.get(`${this.configService.get('SB_REST_SERVER_URL')}/sb/events`))?.data?.data;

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
                        .map(market => FancyMarketUpdateDto.fromFancyEventMarket(market, eventId)) as FancyMarketUpdateDto[];
                };
            }
            const fancyEvent = await axios.get(`${this.configService.get('SB_REST_SERVER_URL')}/sb/fancy/event-market/${eventId}`);
            return (fancyEvent?.data?.message == "Success") ? fancyEvent?.data?.data as FancyMarketUpdateDto[] : null
        }
        catch (error) {

            this.logger.error(`Get fancy event: ${error.message}`, FancyService.name);

        }
    }



}
