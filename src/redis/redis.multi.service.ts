import { Injectable, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';
import configuration from 'src/configuration';

@Injectable()
export class RedisMultiService implements OnModuleDestroy {
  private clients: { [name: string]: Redis } = {};
  private readonly pendingHGetRequests = new Map<string, Promise<string | null>>();
  private readonly pendingHGetStartWithRequests = new Map<string, Promise<any[]>>();
  constructor() {
    // this.initializeClient(configuration.redis.client.clientFrontEndSub, process.env.REDIS_FE_URL);
    this.initializeClient(configuration.redis.client.clientFrontEnd, process.env.REDIS_FE_URL);
    this.initializeClient(configuration.redis.client.clientdragonfly, process.env.DRAGONFLY_URL);
    // Add more clients as needed
  }

  private initializeClient(clientName: string, url: string) {
    try {
      const client = new Redis(url);
      client.on('error', (err) => {
        console.error(`Redis client ${clientName}  URL:${URL} encountered an error:`, err);
      });
      this.clients[clientName] = client;
    } catch (err) {
      console.error(`Failed to initialize Redis client ${clientName}  URL:${URL}`, err);
    }
  }


  async get(client: string, key: string): Promise<string> {
    const redis = this.getClient(client);
    if (redis)
      return await redis.get(key);
  }


  async hset(client: string, key: string, field: string, value: string) {
    const redis = this.getClient(client);
    if (redis)
      await redis.hset(key, field, value);
  }



  async hGet(client: string, key: string, field: string): Promise<string | null> {
    const cacheKey = `${client}::${key}::${field}`;

    // Reuse ongoing request if exists
    if (this.pendingHGetRequests.has(cacheKey)) {
      return this.pendingHGetRequests.get(cacheKey);
    }

    const requestPromise = (async () => {
      const redis = this.getClient(client);
      if (!redis) return null;

      try {
        return await redis.hget(key, field);
      } catch (error) {
        console.error(`Error in hGet for ${cacheKey}:`, error);
        this.pendingHGetRequests.delete(cacheKey);
      } finally {
        this.pendingHGetRequests.delete(cacheKey);
      }
    })();

    this.pendingHGetRequests.set(cacheKey, requestPromise);
    return requestPromise;
  }





  async hGetStartWith(client: string, key: string, fieldPrefix: string): Promise<any[]> {
    const cacheKey = `${client}::${key}::${fieldPrefix}`;
    // Check if a request for this cache key is already pending
    if (this.pendingHGetStartWithRequests.has(cacheKey)) {
      return this.pendingHGetStartWithRequests.get(cacheKey);
    }
    const requestPromise = (async () => {
      const redis = this.getClient(client);
      if (!redis) return null;

      try {
        const fields = await redis.hkeys(key);
        const matchingFields = fields.filter(field => field.startsWith(fieldPrefix));

        const result: any[] = [];
        for (const field of matchingFields) {
          const value = await redis.hget(key, field);
          if (value) result.push(JSON.parse(value));
        }

        return result;
      } catch (error) {
        console.error(`Error in hGetStartWith for ${cacheKey}:`, error);
        this.pendingHGetStartWithRequests.delete(cacheKey);
      } finally {
        this.pendingHGetStartWithRequests.delete(cacheKey);
      }
    })();

    this.pendingHGetStartWithRequests.set(cacheKey, requestPromise);
    return requestPromise;
  }



  pipeline(clientName: string) {
    const client = this.getClient(clientName);
    if (!client) throw new Error(`Cache client ${clientName} not found`);
    return client.pipeline();
  }

  async executePipeline(pipeline) {
    try {
      const results = await pipeline.exec();
      return results;
    } catch (err) {
      console.error('Error executing pipeline:', err);
    }
  }


  private getClient(clientName: string): Redis {
    return this.clients[clientName];
  }

  async onModuleDestroy() {
    for (const client of Object.values(this.clients)) {
      await client.quit();
    }
  }
}
