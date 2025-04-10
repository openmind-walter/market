import { Injectable } from '@nestjs/common';
import { LoggerService } from 'src/common/logger.service';
import configuration from 'src/configuration';
import { RedisMultiService } from 'src/redis/redis.multi.service';
import { CachedKeys } from 'src/utlities';

const PROVIDERS = ['SB'];

@Injectable()
export class LiveMatchService {
    constructor(
        private redisMutiService: RedisMultiService, private loggerService: LoggerService) { }
    async getEventLiveMatch(eventId) {
        const { liveMatchKey, redis } = configuration;
        try {
            const results = await Promise.all(PROVIDERS.map(async (provider) => {
                const field = CachedKeys.getLiveMatchEventHashField(provider, eventId);
                const liveMatchData = await this.redisMutiService.hGet(redis.client.clientdragonfly, liveMatchKey, field);
                return { [provider]: liveMatchData ? JSON.parse(liveMatchData) : null };
            }));
            const mergedResults = results.reduce((acc, curr) => ({ ...acc, ...curr }), {});
            return Object.values(mergedResults).some(value => value !== null) ? mergedResults : null;
        } catch (error) {
            this.loggerService.error(
                `Failed to get Event live match: ${eventId} ${error.message}`,
                LiveMatchService.name,
            );
            return null;
        }
    }
}
