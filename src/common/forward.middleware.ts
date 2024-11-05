import { Injectable, NestMiddleware, HttpStatus } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import axios from 'axios';
import axiosRetry from 'axios-retry';
import { UserSession } from 'src/models/session';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor() {
    axiosRetry(axios, {
      retries: 2,
      retryDelay: (retryCount) => retryCount * 500,
      retryCondition: (error) => {
        return !error.response;
      },
    });
  }
  async use(req: Request & { user?: UserSession }, res: Response, next: NextFunction) {
    try {


      // req.user = {
      //   session_email: 'dev-s1@bookiekit.net',
      //   session_is_active: 'true',
      //   session_currency: 'HKD',
      //   session_roles: 'sub_account',
      //   session_domain_name: 'bookiekit.net',
      //   session_permissions: 'canSetTakeRisk,canViewBetStatus',
      //   session_id: 'g7IY',
      //   session_name: 'dev-s1-bookiekit-net',
      //   session_parent_id: 'YYjY',
      //   session_language: '',
      // };

      console.log('Authenticated user:', req?.user && JSON.stringify(req.user));
      return next();
      if (!process.env.AUTH_REDIS_SERVICE_URL) {
        console.error('Error: AUTH_REDIS_SERVICE_URL environment variable is not set');
        return res.status(HttpStatus.INTERNAL_SERVER_ERROR).end();
      }
      const response = await axios.post(
        `${process.env.AUTH_REDIS_SERVICE_URL}/validate`,
        {},
        { headers: req.headers }
      );

      if (response) {
        req.user = response.data as UserSession;
        console.log('Authenticated user:', req?.user && JSON.stringify(req.user));
        return next();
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
        response: error?.response ? {
          url: `${process.env.AUTH_REDIS_SERVICE_URL}/validate`,
          status: error.response.status,
          data: error.response.data,
        } : `No response from validation service ${process.env.AUTH_REDIS_SERVICE_URL}/validate`,
        clientRequest: {
          method: req?.method,
          url: req?.url,
          headers: req?.headers,
          body: req?.body,
        },
      }));

      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ message: 'Something went wrong' });
    }
  }



}
