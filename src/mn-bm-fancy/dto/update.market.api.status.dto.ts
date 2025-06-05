import { IsString, IsNumber, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateMarketApiStatusDto {

  @ApiProperty({ description: 'Internal Market ID' })
  @IsString()
  INTERNAL_MARKET_ID: string;


  @ApiProperty({ description: 'API Name' })
  @IsString()
  API_NAME: string

  @ApiProperty({ description: 'is active', type: Boolean })
  @IsBoolean()
  IS_ACTIVE: boolean;


}
