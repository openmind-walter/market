import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {

  IsIn,
  IsOptional,
} from 'class-validator';



export class MarketStatusFilter{
    
      @ApiPropertyOptional({ type: String, description: 'Local' })
      @IsOptional()
      @IsIn(['en', 'da','de',  'it', 'pt', 'ru', 'es', 'sv'
        ], { message: `local must be one of the following values: ${['en', 'da','de',  'it', 'pt', 'ru', 'es', 'sv' ]}` })
      locale?:string;
    
      @ApiProperty({ type: String, description: 'market Id or  ids' })
       ids: string;
}