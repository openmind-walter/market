import { Provider } from '@nestjs/common';
import axios from 'axios';
import * as http from 'http';
import * as https from 'https';

export const AxiosPoolProvider: Provider = {
  provide: 'AXIOS_POOL_INSTANCE',
  useValue: axios.create({
    httpAgent: new http.Agent({ keepAlive: true, maxSockets: 100 }),
    httpsAgent: new https.Agent({ keepAlive: true, maxSockets: 100 }),
    timeout: 5000, 
  }),
};