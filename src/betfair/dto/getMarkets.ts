import { ApiPropertyOptional } from '@nestjs/swagger';

export class GetSportsMatchOddsAndWinHighlightsQueryDto {
  @ApiPropertyOptional({ type: Date, description: 'Start time of the market' })
  marketStartTime?: Date;

  @ApiPropertyOptional({
    type: Number,
    description: 'Maximum number of results to return',
    default: 100,
  })
  maxResults?: number;

  @ApiPropertyOptional({ type: String, description: 'Event Type ID' })
  eventTypeId?: string;

  @ApiPropertyOptional({ type: String, description: 'Local' })
  local?:string;
}
