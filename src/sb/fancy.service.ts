import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { LoggerService } from 'src/common/logger.service';
import configuration from 'src/configuration';
import { FancyMarket, FanyRunnerStaus } from 'src/models/fancy.market';
import { UserSession } from 'src/models/session';
import { RedisMultiService } from 'src/redis/redis.multi.service';
import { CachedKeys } from 'src/utlities';
import { FancyMaraketStaus } from './dto/fancy.market.update.dto ';

const { sbHashKey } = configuration;
const SERVICE_ID = 'SB001'
@Injectable()
export class FancyService {
    constructor(private configService: ConfigService, private redisMutiService: RedisMultiService, private logger: LoggerService) { }
    async getEvents() {
        try {
            return (await axios.get(`${this.configService.get('SB_REST_SERVER_URL')}/sb/events`))?.data?.data;

        }
        catch (error) {
            this.logger.error(`Get fancy events: ${error.message}`, FancyService.name);

        }
    }
    async getFancyEvent(eventId: string, userSession: UserSession) {
        try {
            if (!userSession?.session_domain_id) {
                this.logger.error('User session domain ID is required', FancyService);
            }
            const field = CachedKeys.getFancyHashField(eventId, userSession.session_domain_id, SERVICE_ID, '1');
            const cachedFancyData = await this.redisMutiService.hGet(configuration.redis.client.clientdragonfly, sbHashKey, field);

            if (!cachedFancyData) {
                this.logger.error(`No cached fancy data found for field: ${field}`, FancyService);
                return [];
            }
            let parsedData: FancyMarket = JSON.parse(cachedFancyData);
            // Filter out suspended runners if they exist
            const runners = parsedData?.runners?.filter(r => r.status !== FanyRunnerStaus.SUSPENDED) || [];


            parsedData = { ...parsedData, runners };

            // Ensure we always return an array of FancyMarket
            return Array.isArray(parsedData) ? parsedData : [parsedData];
        } catch (error) {
            this.logger.error(`Error fetching fancy event for eventId: ${eventId}, sessionDomainId: ${userSession?.session_domain_id}: ${error.message}`, FancyService.name);
            return [];
        }
    }

}




