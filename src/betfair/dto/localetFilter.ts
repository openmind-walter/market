import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {

  IsIn,
  IsOptional,
} from 'class-validator';



export class Localefilter {
  @ApiPropertyOptional({ type: String })
  @IsOptional()
  locale?: string;

}