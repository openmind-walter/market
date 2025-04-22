import { Injectable } from '@nestjs/common';
import { MarketCatalogService } from 'src/betfair/services/market-catalog.service';
import { LoggerService } from 'src/common/logger.service';
import configuration from 'src/configuration';
import { MarketEvent } from 'src/models';
import { FancyMarket } from 'src/models/fancy.market';
import { RedisMultiService } from 'src/redis/redis.multi.service';
import { CachedKeys } from 'src/utlities';

const { sbHashKey } = configuration;
const SERVICE_ID = 'SB001'
@Injectable()
export class FancyService {
    constructor(private redisMutiService: RedisMultiService, private logger: LoggerService,
        private marketCatalogService: MarketCatalogService) { }
    async getActiveEvents(sb_type: 'bookmaker' | 'fancy') {
        try {
            const cricketMarkets = await this.marketCatalogService.getMatchOddsMarketByEventType(4, 100);
            if (!cricketMarkets || cricketMarkets?.length == 0) return [];

            const cricketEvents = cricketMarkets?.map(market => {
                return {
                    id: market?.event.id,
                    name: market?.event.name,
                    openDate: market?.marketStartTime,
                    competitionName: market?.competition?.name,
                    marketId: market?.marketId,
                    runner: market?.runners,
                    countryCode: market?.event?.countryCode,
                    timezone: market.event?.timezone,
                    venue: market?.event.venue
                }
            }) as MarketEvent[];

            const pipeline = this.redisMutiService.pipeline(configuration.redis.client.clientdragonfly);
            const eventFieldMap = new Map<string, string>();

            if (sb_type == 'fancy') {
                for (const event of cricketEvents) {
                    const field = CachedKeys.getFancyHashField(event.id, 0, SERVICE_ID, '1');
                    eventFieldMap.set(event.id, field);
                    pipeline.hexists(sbHashKey, field);
                }
            }

            const results = await this.redisMutiService.executePipeline(pipeline);

            const activeEvents = cricketEvents.filter((_, index) => results[index]);

            return activeEvents;

        } catch (error) {
            this.logger.error(`Get active SB events failed (${sb_type}): ${error.message}`, FancyService.name);
            return [];
        }
    }

    async getFancyEvent(eventId: string, wl, cached?: boolean) {
        try {
            if (!wl) {
                this.logger.error('User session domain ID is required', FancyService.name);
                return [];
            }
            const field = cached ? CachedKeys.getFancyStoreHashField(eventId, wl, SERVICE_ID, '1') : CachedKeys.getFancyHashField(eventId, wl, SERVICE_ID, '1');
            const cachedFancyData = await this.redisMutiService.hGet(configuration.redis.client.clientdragonfly, sbHashKey, field);
            if (!cachedFancyData) return [];
            let parsedData: FancyMarket = JSON.parse(cachedFancyData);
            // Ensure we always return an array of FancyMarket
            return Array.isArray(parsedData) ? parsedData : [parsedData];
        } catch (error) {
            this.logger.error(`Error fetching fancy event for eventId: ${eventId},  session domain id (wl): ${wl}: ${error.message}`, FancyService.name);
            return [];
        }
    }



    async getMarket(eventId: string, providerId, wl) {
        try {
            const fancyMarkets = await this.getFancyEvent(eventId, wl, true);
            return fancyMarkets?.find(bm => bm.providerId == providerId);
        }
        catch (error) {
            this.logger.error(`Error fetching bookmaker  maket : ${eventId},  session domain id (wl): ${wl}: ${error.message}`, FancyService.name);
            return null;
        }
    }

}




