import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsOptional,
} from 'class-validator';
import { Locale } from './localetFilter';
import { Transform } from 'class-transformer';



export class MarketStatusFilter{
    
      @ApiPropertyOptional({ type:  Locale , description: 'Local' })
      @ApiPropertyOptional({
        enum: Locale, 
        description: 'Locale (allowed values: en, da, de, it, pt, ru, es, sv)',
        example: 'en', 
      })
      @IsOptional()
      @Transform(({ value }) => value?.toLowerCase())
      @IsEnum(Locale, {
        message: `Locale must be one of the following values: ${Object.values(Locale).join(', ')}`,
      })
      locale?:string;
    
      @ApiProperty({ type: String, description: 'market Id or  ids' })
       ids: string;
}