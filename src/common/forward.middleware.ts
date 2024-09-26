import { Injectable, NestMiddleware, HttpStatus } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import axios from 'axios';

import { UserSession } from 'src/models/session';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  async use(req: Request & { user?: UserSession }, res: Response, next: NextFunction) {
    try {
      return next();
      if (!process.env.AUTH_REDIS_SERVICE_URL) {
        console.error('Error: AUTH_REDIS_SERVICE_URL environment variable is not set');
        return res.status(HttpStatus.INTERNAL_SERVER_ERROR).end();
      }

      const response = await axios({
        method: 'POST',
        url: `${process.env.AUTH_REDIS_SERVICE_URL}/validate`,
        headers: req.headers,
      });

      if (response) {
        console.log('user',response.data)
        const user = response.data as  UserSession;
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
          status: response.status,
          data: response.data,
        });
      }

      return res.status(HttpStatus.UNAUTHORIZED).json({ message: 'Unauthorized access' });
    } catch (error) {
      if (error.response && error.response.status === HttpStatus.UNAUTHORIZED) {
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
}
