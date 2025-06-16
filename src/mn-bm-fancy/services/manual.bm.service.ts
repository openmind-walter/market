import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import * as http from 'http';
import { LoggerService } from 'src/common/logger.service';
import { BookmakerMarket } from 'src/models/bookmaker';
import { UpdateBookmakerOddsListDto } from '../dto/update.bm.odds.dto';
import { BookMakerSettleDto } from '../dto/settle.dto';

const BASE_URL = 'MN_BM_FANCY_SERVER_URL';
@Injectable()
export class ManualBookmakerService {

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


    async getBookmakerMarket(internalMarketId: string, eventId: string, whiteLabelId: number): Promise<BookmakerMarket | null> {
        const url = `${this.configService.get(BASE_URL)}/v1/mn-bm/${eventId}/${internalMarketId}/${whiteLabelId}`;
        try {
            const response = await this.axiosInstance.get(url);
            return response.data?.data;
        } catch (error) {
            this.loggerService.error(
                `Error  get  manual  bookmaker:  ${whiteLabelId}, url: ${url}  ${error.message} ${process.env?.MN_BM_FANCY_SERVER_URL} `,
                ManualBookmakerService.name,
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
                ManualBookmakerService.name,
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
                ManualBookmakerService.name,
            );
            return null;
        }

    }


    async settleBookmakerMarket(internalMarketId: string, eventId: string, whiteLabelId: number, body: BookMakerSettleDto) {
        const url = `${this.configService.get(BASE_URL)}/v1/mn-bm/settle/${eventId}/${internalMarketId}/${whiteLabelId}`;
        try {
            const response = await this.axiosInstance.put(url, body);
            return response.data?.data || null;
        } catch (error) {
            this.loggerService.error(
                `Error  settle manual bookmaker  ${error.message} ${process.env?.MN_BM_FANCY_SERVER_URL} `,
                ManualBookmakerService.name,
            );
            return null;
        }
    }
    async voidBookmakerMarket(internalMarketId: string, eventId: string, whiteLabelId: number) {
        const url = `${this.configService.get(BASE_URL)}/v1/mn-bm/void/${eventId}/${internalMarketId}/${whiteLabelId}`;
        try {
            const response = await this.axiosInstance.put(url);
            return response.data?.data || null;
        } catch (error) {
            this.loggerService.error(
                `Error  void manual bookmaker  ${error.message} ${process.env?.MN_BM_FANCY_SERVER_URL} `,
                ManualBookmakerService.name,
            );
            return null;
        }
    }

}
