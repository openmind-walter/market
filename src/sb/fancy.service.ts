import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { LoggerService } from 'src/common/logger.service';
import configuration from 'src/configuration';
import { FancyMarket } from 'src/models/fancy.market';
import { UserSession } from 'src/models/session';
import { RedisMultiService } from 'src/redis/redis.multi.service';
import { CachedKeys } from 'src/utlities';

const { sbHashKey } = configuration;
const SERVICE_ID = 'SB001'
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
    async getFancyEvent(eventId: string, userSession: UserSession) {
        try {
            const field = CachedKeys.getFancyHashField(eventId, userSession?.session_domain_id, SERVICE_ID, '1');
            const cachedBookMakerData = await this.redisMutiService.hGet(configuration.redis.client.clientdragonfly, sbHashKey, field);
            if (cachedBookMakerData) {
                const parsedData = JSON.parse(cachedBookMakerData) as FancyMarket;
                return Array.isArray(parsedData) ? parsedData : [parsedData];
            }
            return null;
        }
        catch (error) {
            this.logger.error(`Get fancy event: ${error.message}`, FancyService.name);
        }
    }
}




