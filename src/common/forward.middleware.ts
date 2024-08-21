import { Injectable, NestMiddleware, HttpStatus } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import axios from 'axios';

@Injectable()
export class ForwardMiddleware implements NestMiddleware {
  async use(req: Request, res: Response, next: NextFunction) {

    try {
        if(!process.env.AUTH_REDIS_SERVICE_URL)
        {
         console.log('env AUTH_REDIS_SERVICE_URL not set') 
         return res.end()  
        }
      const response = await axios({
        method: 'GET', 
        url: process.env.AUTH_REDIS_SERVICE_URL, 
        headers: req.headers,

      }); 
      if (response.status === HttpStatus.OK) {
        return res.status(HttpStatus.OK).json(response.data);
      }
      return res.status(HttpStatus.UNAUTHORIZED).json({ message: 'Unauthorized access' });
    } catch (error) {
      if (error.response) {
        return res.status(error.response.status).json(error.response.data);
      }
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ message: 'Internal server error' });
    }
  }
}
