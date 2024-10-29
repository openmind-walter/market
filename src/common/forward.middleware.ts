import { Injectable, NestMiddleware, HttpStatus } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import axios from 'axios';

import { UserSession } from 'src/models/session';


@Injectable()
export class AuthMiddleware implements NestMiddleware {
  private authMutex = Promise.resolve();
  async use(req: Request & { user?: UserSession }, res: Response, next: NextFunction) {
    try {
      if (!process.env.AUTH_REDIS_SERVICE_URL) {
        console.error('Error: AUTH_REDIS_SERVICE_URL environment variable is not set');
        return res.status(HttpStatus.INTERNAL_SERVER_ERROR).end();
      }
      await this.authMutex;
      this.authMutex = (async () => {
        const response = await axios({
          method: 'POST',
          url: `${process.env.AUTH_REDIS_SERVICE_URL}/validate`,
          headers: req.headers,
        });

        if (response) {
          req.user = response.data as UserSession;
          console.log('user', response.data)
          const user = response.data as UserSession;
          req.user = user;
          return next();
        } else {
          console.error('Unauthorized request:', {
            method: req.method,
            url: req.url,
            headers: req.headers,
            body: req.body,
          });
          console.error('Unauthorized response from validation service:', {
            status: response?.status,
            data: response?.data,
          });
          res.status(HttpStatus.UNAUTHORIZED).json({ message: 'Unauthorized access' });
        }
      })();
      await this.authMutex;

    } catch (error) {
      this.handleError(error, req, res);
    }
  }

  private handleError(error: any, req: Request, res: Response) {

    if (error?.response && error?.response.status === HttpStatus.UNAUTHORIZED) {
      console.error('401 Unauthorized Error in AuthMiddleware:', {
        message: error.message,
        request: {
          method: req.method,
          url: req.url,
          headers: req.headers,
          body: req.body,
        },
        response: {
          url: `${process.env.AUTH_REDIS_SERVICE_URL}/validate`,
          status: error.response.status,
          data: error.response.data,
        },
      });
      return res.status(HttpStatus.UNAUTHORIZED).json({ message: 'Unauthorized access' });
    }

    console.error('Error in AuthMiddleware:', {
      message: error?.message,
      stack: error?.stack,
      request: {
        method: req?.method,
        url: req?.url,
        headers: req?.headers,
        body: req?.body,
      },
      response: error?.response ? {
        url: `${process.env.AUTH_REDIS_SERVICE_URL}/validate`,
        status: error?.response?.status,
        data: error?.response?.data,
      } : `No response from validation service ${process.env.AUTH_REDIS_SERVICE_URL}/validate`,
    });

    return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ message: 'Something went wrong' });
  }

}

// for dev
// const f = {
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
// }

// const user = f as UserSession;
// req.user = user;
// return next();