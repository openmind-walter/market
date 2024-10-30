import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { LoggerService } from 'src/common/logger.service';
import { UserSession } from 'src/models/session';
import * as http from 'http';


@Injectable()
export class NavigationService {
  private axiosInstance: AxiosInstance;

  constructor(
    private configService: ConfigService,
    private logger: LoggerService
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

  bf_rest_SERVER_URL = 'BF_REST_SERVER_URL'




  /**
   * Fetches sport details by sport ID and converts it to navigation menu format.
   * @param {number | string} id - The ID of the sport to fetch details for.
   * @returns {Promise<NavMenu>} A promise that resolves to a NavMenu object containing the sport details.
   */
  async getSport(id, locale?: string) {
    try {
      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/navigation/sports/${id}`
      const params = { locale }
      const response = await this.axiosInstance.get(url, { params });
      return response?.data?.data;
    } catch (error) {
      this.logger.error(
        `Error   navigation getSport ${error}`,
        NavigationService.name,
      );
    }
  }
  /**
   * Fetches group details by group ID and finds the event types grouped by the specified ID.
   * @param {number | string} id - The ID of the group to fetch details for.
   * @returns {Promise<any[]>} A promise that resolves to an array of event types grouped by the specified ID.
   */
  async getGroup(id, locale?: string) {
    try {

      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/navigation/group/${id}`
      const params = { locale }
      const response = await this.axiosInstance.get(url, { params });
      return response?.data?.data;
    } catch (error) {
      this.logger.error(
        `Error   navigation getGroup ${error}`,
        NavigationService.name,
      );
    }
  }


  /**
   * Fetches group details by group ID and finds the event types grouped by the specified ID.
   * @param {number | string} id - The ID of the group to fetch details for.
   * @returns {Promise<any[]>} A promise that resolves to an array of  group types Market by the specified ID.
   */
  async getEvent(id, locale?: string) {
    try {
      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/navigation/event/${id}`
      const params = { locale }
      const response = await this.axiosInstance.get(url, { params });
      return response?.data?.data;;
    } catch (error) {
      this.logger.error(
        `Error   navigation getGroup ${error}`,
        NavigationService.name,
      );
    }
  }

  /**
    * Fetches all sports and converts the event types to navigation menu format.
    * @returns {Promise<NavMenu[]>} A promise that resolves to an array of NavMenu objects containing the sport details.
    */
  async getSports(userSession: UserSession, locale?: string) {
    try {
      const url = `${this.configService.get(this.bf_rest_SERVER_URL)}/navigation/sports`;
      const params = { domain_name: userSession?.session_domain_name, locale }
      const response = await this.axiosInstance.get(url, { params });
      return response?.data?.data;
    } catch (error) {
      this.logger.error(
        `Error   navigation getSports ${error}`,
        NavigationService.name,
      );
    }
  }


  async getEventMarkets(id, local) {
    try {
      const params = local ? { local } : {};
      const baseUrl = this.configService.get(this.bf_rest_SERVER_URL);
      const url = `${baseUrl}/navigation/event-market/${id}`;

      const response = await this.axiosInstance.get(url, { params });
      return response?.data?.data

    } catch (error) {
      this.logger.error(
        `Error get Event Markets ${error}`,
        NavigationService.name,
      );
    }
  }


  async searchEventsRace(page, size, keyword, eventTypeIds, locale?: string) {
    try {
      const baseUrl = this.configService.get(this.bf_rest_SERVER_URL);
      const url = `${baseUrl}/navigation/search`;
      const params = { page, size, keyword, eventTypeIds, locale }
      const response = await this.axiosInstance.get(url, { params });
      return response?.data?.data
    } catch (error) {
      this.logger.error(
        `Error search Events Race ${error}`,
        NavigationService.name,
      );
    }
  }

}














