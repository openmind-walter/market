import { Controller, Get, Param, Headers, Req, BadRequestException } from '@nestjs/common';
import axios from 'axios';
import { UserSession } from './models/session';

@Controller()
export class AppController {
  constructor() { }

  @Get()
  getHello() {
    return;
  }

  @Get('validate/:times')
  async getMarketByEvent(
    @Param('times') times: number,
    @Headers() headers: any,
    @Req() req: any
  ) {
    if (!times || isNaN(times) || times <= 0) {
      throw new BadRequestException('The "times" parameter must be a positive number.');
    }

    // Create an array of promises to call the validate API in parallel
    const validationPromises = Array.from({ length: times }, async () => {
      try {
        const response = await axios({
          method: 'POST',
          url: `${process.env.AUTH_REDIS_SERVICE_URL}/validate`,
          headers: headers,
        });

        if (response && response.status === 200) {
          console.log('User', 'authorized user on validate API call');
          const user = response.data as UserSession;
          req.user = user; // This may get overwritten in a parallel scenario, use with caution
        } else {
          console.error('Unauthorized response from validation service:', {
            status: response.status,
            data: response.data,
          });
        }
      } catch (error) {
        console.error('Error during validation request:', error);
      }
    });

    // Wait for all requests to complete
    await Promise.all(validationPromises);

    return { message: `Validation completed ${times} times in parallel`, statusCode: 200 };
  }
}
