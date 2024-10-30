import { Injectable, NestMiddleware, HttpStatus } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import axios, { AxiosInstance } from 'axios';
import { UserSession } from 'src/models/session';
import * as http from 'http';




@Injectable()
export class AuthMiddleware implements NestMiddleware {
  private axiosInstance: AxiosInstance;

  constructor() {

    this.axiosInstance = axios.create({
      httpAgent: new http.Agent({
        keepAlive: true,
        maxSockets: 100,
        maxFreeSockets: 10,
        timeout: 5000,
      }),
    });
  }

  async use(req: Request & { user?: UserSession }, res: Response, next: NextFunction) {
    try {
      if (!process.env.AUTH_REDIS_SERVICE_URL) {
        console.error('Error: AUTH_REDIS_SERVICE_URL environment variable is not set');
        return res.status(HttpStatus.INTERNAL_SERVER_ERROR).end();
      }
      const response = await this.axiosInstance.post(
        `${process.env.AUTH_REDIS_SERVICE_URL}/validate`,
        {},
        { headers: req.headers }
      );

      if (response && response.status === 200) {
        req.user = response.data as UserSession;
        console.log('Authenticated user:', req?.user && JSON.stringify(req.user));
        next();
      } else {
        this.handleUnauthorized(res, req);
      }
    } catch (error) {
      this.handleError(error, req, res);
    }
  }

  private handleUnauthorized(res: Response, req: Request) {
    console.log('Unauthorized request:', JSON.stringify({
      method: req.method,
      url: req?.url,
      headers: req?.headers,
      body: req?.body,
    }));
    return res.status(HttpStatus.UNAUTHORIZED).json({ message: 'Unauthorized access' });
  }

  private handleError(error: any, req: Request, res: Response) {
    if (error?.response?.status === HttpStatus.UNAUTHORIZED) {
      this.handleUnauthorized(res, req);
    } else {
      console.error('Error in AuthMiddleware:', JSON.stringify({
        message: error?.message,
        request: {
          method: req?.method,
          url: req?.url,
          headers: req?.headers,
          body: req?.body,
        },
        response: error?.response ? {
          url: `${process.env.AUTH_REDIS_SERVICE_URL}/validate`,
          status: error.response.status,
          data: error.response.data,
        } : `No response from validation service ${process.env.AUTH_REDIS_SERVICE_URL}/validate`,
      }));

      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ message: 'Something went wrong' });
    }
  }



}
