import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import * as http from 'http';
import { LoggerService } from 'src/common/logger.service';
import { BookmakerConfigDto } from './dto/bookmakerConfig';

const BASE_URL = 'MN_BM_FANCY_SERVER_URL';
@Injectable()
export class BmCofigService {
    private axiosInstance: AxiosInstance;
    constructor(
        private configService: ConfigService,
        private loggerService: LoggerService
    ) {
        this.axiosInstance = axios.create({
            httpAgent: new http.Agent({
                keepAlive: true,
                maxSockets: 100,
                maxFreeSockets: 50,
                timeout: 5000,
            }),
        });
    }



    async getBmConfigOfWLByEventTypeId(
        eventTypeId: number,
        whiteLabelId
    ): Promise<BookmakerConfigDto[]> {
        try {
            const url = `${this.configService.get(BASE_URL)}/bm-conifg/${eventTypeId}/${whiteLabelId}`;
            const response = await this.axiosInstance.get(url);
            return response.data?.data;
        } catch (error) {
            this.loggerService.error(
                `Error fetching bookmaker config for , whiteLabelId ${whiteLabelId}: ${error.message}`,
                BmCofigService.name,
            );
            return [];
        }
    }

    async getBmConfigOfWL(whiteLabelId): Promise<BookmakerConfigDto[]> {
        try {

            const url = `${this.configService.get(BASE_URL)}/bm-conifg/${whiteLabelId}`;
            const response = await this.axiosInstance.get(url);
            return response.data?.data;
        } catch (error) {
            this.loggerService.error(
                `Error fetching bookmaker config for , whiteLabelId ${whiteLabelId}: ${error.message}`,
                BmCofigService.name,
            );
            return [];
        }
    }

}
