import { Injectable, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';
import configuration from 'src/configuration';

@Injectable()
export class RedisMultiService implements OnModuleDestroy {
  private clients: { [name: string]: Redis } = {};
  constructor() {
    // this.initializeClient(configuration.redis.client.clientFrontEndSub, process.env.REDIS_FE_URL);
    this.initializeClient(configuration.redis.client.clientFrontEnd, process.env.REDIS_FE_URL);
    // this.initializeClient(configuration.redis.client.clientFrontEndPub, process.env.REDIS_FE_URL);
    this.initializeClient(configuration.redis.client.clientBackEnd, process.env.REDIS_BE_URL);
    this.initializeClient(configuration.redis.client.clientBackendEndPub, process.env.REDIS_BE_URL);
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


  async hGet(client: string, key: string, field: string) {
    const redis = this.getClient(client);
    if (redis) {
      return await redis.hget(key, field);
    }
    return null;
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
