import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class GetSportsMatchOddsAndWinHighlightsQueryDto {
  @ApiPropertyOptional({ type: Date, description: 'Start time of the market' })
  marketStartTimeTo?: Date;

  @ApiPropertyOptional({
    type: Number,
    description: 'Maximum number of results to return',
    default: 1,
  })
  maxResults?: number;


  @ApiPropertyOptional({ type: String, description: 'Local' })
  @IsOptional()
  @IsIn(['en', 'da','de',  'it', 'pt', 'ru', 'es', 'sv'
    ], { message: `local must be one of the following values: ${['en', 'da','de',  'it', 'pt', 'ru', 'es', 'sv' ]}` })
  local?:string;

  @ApiPropertyOptional({
    type: String,
    description: 'IDs of sports concatenated with comma',
    default: '1,2,4,7,4339',
  })
  @IsString()
  @IsNotEmpty()
  sportsId: string;
}
