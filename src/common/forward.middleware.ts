import { Injectable, NestMiddleware, HttpStatus } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import axios from 'axios';
import { request } from 'http';


@Injectable()
export class AuthMiddleware implements NestMiddleware {
  async use(req: Request, res: Response, next: NextFunction) {
    try {
      if (!process.env.AUTH_REDIS_SERVICE_URL) {
        console.error('Error env AUTH_REDIS_SERVICE_URL not set');
        return res.end();
      }
      const response = await axios({
        method: 'POST',
        url: `${process.env.AUTH_REDIS_SERVICE_URL}/validate`,
        headers: req.headers,
      });

      if (response.status === HttpStatus.CREATED) {
        return next(); 
      }
      else{
      console.error('Unauthorized request', JSON.stringify(request))
      console.error(`Response ${process.env.AUTH_REDIS_SERVICE_URL}/validate`, JSON.stringify(response))
    }
      return res.status(HttpStatus.UNAUTHORIZED).json({ message: 'Unauthorized access' });
    } catch (error) {
      console.error('Error AuthMiddleware',JSON.stringify(error))
      if (error.response) return res.status(error.response.status).json(error?.response?.data);
       return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ message: 'Something went wrong' });
    }
  }
}
