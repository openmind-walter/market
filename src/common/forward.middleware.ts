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
        method: 'GET',
        url: `${process.env.AUTH_REDIS_SERVICE_URL}/validate`,
        headers: req.headers,
      });

      if (response.status === HttpStatus.OK) {
        return next(); 
      }
      else{
      console.log('Unauthorized request', JSON.stringify(request))
      console.log(`Response ${process.env.AUTH_REDIS_SERVICE_URL}/validate`, JSON.stringify(response))
    }
      return res.status(HttpStatus.UNAUTHORIZED).json({ message: 'Unauthorized access' });
    } catch (error) {
      if (error.response) {
        return res.status(error.response.status).json(error?.response?.data);
      }
      console.error('Error AuthMiddleware',JSON.stringify(error))
       return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ message: 'Something went wrong' });
    }
  }
}
