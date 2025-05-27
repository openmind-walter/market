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
  async use(req: Request & { user?: UserSession; userIP?: string | string[] }, res: Response, next: NextFunction) {

    console.log("==================================================================================");
  const startTotal = Date.now();

  // Log the incoming request URL
  console.log(`[AuthMiddleware] Incoming request: ${req.method} ${req.originalUrl}`);

  try {
    let clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || null;

    // If multiple IPs (in x-forwarded-for), take the first one
    if (typeof clientIp === 'string' && clientIp.includes(',')) {
      clientIp = clientIp.split(',')[0].trim();
    }

    // Convert IPv6 loopback to IPv4
    if (clientIp === '::1' || clientIp === '::ffff:127.0.0.1') {
      clientIp = '127.0.0.1';
    }

    if (!process.env.AUTH_REDIS_SERVICE_URL) {
      console.error('Error: AUTH_REDIS_SERVICE_URL environment variable is not set');
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).end();
    }

    const startValidate = Date.now();
    const response = await axios.post(
      `${process.env.AUTH_REDIS_SERVICE_URL}/validate`,
      {},
      { headers: req.headers }
    );
    const endValidate = Date.now();
    console.log(`[AuthMiddleware] Validate API call took ${endValidate - startValidate} ms`);

    if (response) {
      req.user = response.data as UserSession;
      req.userIP = clientIp;

      const endTotal = Date.now();
      console.log(`[AuthMiddleware]  Total request   process time : ${endTotal - startTotal} ms`);
    console.log("==================================================================================");

      return next();
    } else {
      this.handleUnauthorized(res, req);
    }
  } catch (error) {
    const endTotal = Date.now();
    console.log(`[AuthMiddleware] Total middleware time (with error): ${endTotal - startTotal} ms`);
    this.handleError(error, req, res);
  }
}

  private handleUnauthorized(res: Response, req: Request) {
    // console.log('Unauthorized request:', JSON.stringify({
    //   method: req.method,
    //   url: req?.url,
    //   headers: req?.headers,
    //   body: req?.body,
    // }));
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
