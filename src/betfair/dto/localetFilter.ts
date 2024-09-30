import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsOptional,
} from 'class-validator';


export enum Locale {
  EN = 'en',
  DA = 'da',
  DE = 'de',
  IT = 'it',
  PT = 'pt',
  RU = 'ru',
  ES = 'es',
  SV = 'sv',
}


export class Localefilter {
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
  locale?: string;

}