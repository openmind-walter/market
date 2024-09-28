import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';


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
export class GetSportsMatchOddsAndWinHighlightsQueryDto {
  @ApiPropertyOptional({ type: Date, description: 'Start time of the market' })
  marketStartTimeTo?: Date;

  @ApiPropertyOptional({
    type: Number,
    description: 'Maximum number of results to return',
    default: 1,
  })
  maxResults?: number;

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
  locale?: Locale;

  @ApiPropertyOptional({
    type: String,
    description: 'IDs of sports concatenated with comma',
    default: '1,2,4,7,4339',
  })
  @IsString()
  @IsNotEmpty()
  sportsId: string;
}
