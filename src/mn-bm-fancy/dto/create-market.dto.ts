import { IsString, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum MarketType {
  FANCY = 'FANCY',
  BOOKMAER = 'BOOKMAKER'
}


export class CreateManualMarketDto {

  @ApiProperty({ description: 'Market ID' })
  @IsString()
  MARKET_ID: string;

  @ApiProperty({ description: 'Market Name' })
  @IsString()
  MARKET_NAME: string

  @ApiProperty({ description: 'Market type' })
  @IsString()
  MARKET_TYPE: MarketType;

  @ApiProperty({ description: 'White label ID', type: Number })
  @IsNumber()
  WHITE_LABEL_ID: number;

}
