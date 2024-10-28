import { Controller, Get, Param, Headers, Req, BadRequestException } from '@nestjs/common';
import axios from 'axios';
import { UserSession } from './models/session';
import { LoggerService } from './common';
import { error } from 'console';

@Controller()
export class AppController {
  constructor(private logger: LoggerService) { }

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

    let errorloged = false;
    const validationPromises = Array.from({ length: times }).map(async (_, index) => {
      try {
        const response = await axios({
          method: 'POST',
          url: `${process.env.AUTH_REDIS_SERVICE_URL}/validate`,
          headers: headers,
        });

        if (response && (response.status == 200 || response.status == 304)) {
          const user = response.data as UserSession;
          req.user = user; // Note: This may be overwritten in parallel requests
          return { success: true, url: response.config.url, status: response.status };
        } else {
          const errorDetails = `Unauthorized response for request ${index + 1}: Status ${response.status}`;

          this.logger.error(errorDetails, AppController.name);
          return { success: false, url: response.config.url, status: response.status };
        }
      } catch (error) {
        const errorMessage = `Validation request ${index + 1} failed: ${error.message || error}`;
        if (!errorloged) { console.error(error); errorloged = true }
        this.logger.error(errorMessage, AppController.name);

        return { success: false, url: `${process.env.AUTH_REDIS_SERVICE_URL}/validate`, status: error.response?.status || 500 };
      }
    });

    // Execute all requests concurrently and wait for all to complete
    const results = await Promise.all(validationPromises);

    // Tally up the results
    let passCount = 0;
    let failCount = 0;

    results.forEach(result => {
      if (result.success) {
        passCount++;
      } else {
        failCount++;
      }
    });

    const totalTests = passCount + failCount;
    const passPercentage = (passCount / totalTests) * 100;
    const failPercentage = (failCount / totalTests) * 100;

    return {
      message: `Validation completed ${times} times in parallel`,
      totalTests,
      passCount,
      failCount,
      passPercentage: passPercentage.toFixed(2),
      failPercentage: failPercentage.toFixed(2),
      statusCode: 200,
    };
  }
}
