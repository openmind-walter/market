import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import * as http from 'http';
import { LoggerService } from 'src/common/logger.service';
import { UpdateMarketApiStatusDto } from '../dto/update.market.api.status.dto';
import { UpdateMarketBetConfigDto } from '../dto/update.market.bet.config.dto';
import { CreateManualMarketDto } from '../dto/create-market.dto';
import { BookmakerMarket } from 'src/models/bookmaker';
import { UpdateBookmakerOddsListDto } from '../dto/update.bm.odds.dto';

const BASE_URL = 'MN_BM_FANCY_SERVER_URL';
@Injectable()
export class ManualMarketService {

    private axiosInstance: AxiosInstance;
    constructor(
        private configService: ConfigService,
        private loggerService: LoggerService
    ) {
        this.axiosInstance = axios.create({
            httpAgent: new http.Agent({
                maxSockets: 10,
                maxFreeSockets: 50,
                timeout: 5000,
            }),
        });
    }


    async getManualMarkets(status: string, marketType: string, whiteLabelId: string) {
        const url = `${this.configService.get(BASE_URL)}/v1/mn-bm-fancy-market/${status}/${marketType}/${whiteLabelId}`;
        try {
            const response = await this.axiosInstance.get(url);
            return response.data?.data;
        } catch (error) {
            this.loggerService.error(
                `Error fetching Manual Markets for  whiteLabelId:  ${whiteLabelId}, url: ${url}  ${error.message} ${process.env?.MN_BM_FANCY_SERVER_URL} `,
                ManualMarketService.name,
            );
            return null;
        }
    }
    async getCreateMarketFilters() {
        const url = `${this.configService.get(BASE_URL)}/v1/mn-bm-fancy-market/create-filters`;
        try {
            const response = await this.axiosInstance.get(url);
            return response.data?.data;
        } catch (error) {
            this.loggerService.error(
                `Error fetching  Create Market filters, url: ${url}  ${error.message} ${process.env?.MN_BM_FANCY_SERVER_URL} `,
                ManualMarketService.name,
            );
            return [];
        }
    }
    async createMarket(dto: CreateManualMarketDto) {
        const url = `${this.configService.get(BASE_URL)}/v1/mn-bm-fancy-market`;
        try {
            const response = await this.axiosInstance.post(url, dto);
            return response.data?.data;
        } catch (error) {
            this.loggerService.error(
                `Error  Create manual market , url: ${url}  ${error.message} ${process.env?.MN_BM_FANCY_SERVER_URL} `,
                ManualMarketService.name,
            );
            return null;
        }
    }
    async updateMarketBetConfig(configs: UpdateMarketBetConfigDto) {
        const url = `${this.configService.get(BASE_URL)}/v1/mn-bm-fancy-market/api-configs`;
        try {
            const response = await this.axiosInstance.put(url, configs);
            return response.data?.data;
        } catch (error) {
            this.loggerService.error(
                `Error  update manual market bet config , url: ${url}  ${error.message} ${process.env?.MN_BM_FANCY_SERVER_URL} `,
                ManualMarketService.name,
            );
            return null;
        }

    }
    async updateMarketAPIStatus(dto: UpdateMarketApiStatusDto) {
        const url = `${this.configService.get(BASE_URL)}/v1/mn-bm-fancy-market/api-status`;
        try {
            const response = await this.axiosInstance.put(url, dto);
            return response.data?.data;
        } catch (error) {
            this.loggerService.error(
                `Error  update manual market API Status , url: ${url}  ${error.message} ${process.env?.MN_BM_FANCY_SERVER_URL} `,
                ManualMarketService.name,
            );
            return null;
        }
    }

    async getAllManualMarkets(
        marketType: 'BOOKMAKER' | 'FANCY',
        whiteLabelId: string,
    ) {
        const url = `${this.configService.get(BASE_URL)}/v1/mn-bm-fancy-market/all/${marketType}/${whiteLabelId}`;
        try {
            const response = await this.axiosInstance.get(url);
            return response.data?.data;
        } catch (error) {
            this.loggerService.error(
                `Error fetching All Manual Markets for  whiteLabelId:  ${whiteLabelId}, url: ${url}  ${error.message} ${process.env?.MN_BM_FANCY_SERVER_URL} `,
                ManualMarketService.name,
            );
            return null;
        }
    }


    async getBookmakerMarket(internalMarketId: string, eventId: string, whiteLabelId: number): Promise<BookmakerMarket | null> {
        const url = `${this.configService.get(BASE_URL)}/v1/mn-bm/${eventId}/${internalMarketId}/${whiteLabelId}`;
        try {
            const response = await this.axiosInstance.get(url);
            return response.data?.data;
        } catch (error) {
            this.loggerService.error(
                `Error  get  manual  bookmaker:  ${whiteLabelId}, url: ${url}  ${error.message} ${process.env?.MN_BM_FANCY_SERVER_URL} `,
                ManualMarketService.name,
            );
            return null;
        }
    }



    async updateStatus(internalMarketId: string, eventId: string, whiteLabelId: string, status: string) {
        const url = `${this.configService.get(BASE_URL)}/v1/mn-bm/status/${eventId}/${internalMarketId}/${whiteLabelId}`;
        try {
            const response = await this.axiosInstance.put(url, { status });
            return response.data?.data || null;
        } catch (error) {
            this.loggerService.error(
                `Error  update status  manual bookmaker ${error.message} ${process.env?.MN_BM_FANCY_SERVER_URL} `,
                ManualMarketService.name,
            );
            return null;
        }
    }
    async updateOdds(internalMarketId: string, eventId: string, whiteLabelId: number, body: UpdateBookmakerOddsListDto) {
        const url = `${this.configService.get(BASE_URL)}/v1/mn-bm/odds/${eventId}/${internalMarketId}/${whiteLabelId}`;
        try {
            const response = await this.axiosInstance.put(url, body);
            return response.data?.data || null;
        } catch (error) {
            this.loggerService.error(
                `Error  update Odds manual bookmaker  ${error.message} ${process.env?.MN_BM_FANCY_SERVER_URL} `,
                ManualMarketService.name,
            );
            return null;
        }

    }


}
