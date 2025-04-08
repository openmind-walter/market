import { Module } from '@nestjs/common';
import { MnBmFancyController } from './mn-bm-fancy.controller';
import { BmCofigService } from './bm-config.service';
import { LoggerService } from 'src/common';

@Module({
  controllers: [MnBmFancyController],
  providers: [BmCofigService, LoggerService,]
})
export class MnBmFancyModule { }
