import {
  IsBoolean,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class UpdateMarketBetConfigDto {
  @ApiProperty({ description: 'Internal Market ID' })
  @IsString()
   INTERNAL_MARKET_ID: string;

  @ApiProperty({
    description: 'Array of bet configurations',
    type: () => [BetConfigDto],
  })
  @ValidateNested({ each: true })
  @Type(() => BetConfigDto)
  BET_CONFIG: BetConfigDto[];
}

export class BetConfigDto {
  @ApiProperty({ description: 'API Name' })
  @IsString()
  API_NAME: string;

  @ApiProperty({ description: 'Minimum Bet Size' })
  @IsNumber()
  MIN_BET_SIZE: number;

  @ApiProperty({ description: 'Maximum Bet Size' })
  @IsNumber()
  MAX_BET_SIZE: number;

  @ApiProperty({ description: 'Minimum Volume' })
  @IsNumber()
  MIN_VOLUME: number;

  @ApiProperty({ description: 'Maximum Volume' })
  @IsNumber()
  MAX_VOLUME: number;
}