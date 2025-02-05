import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsString, Matches } from 'class-validator';




export class MarketQueryDto {
    @IsString()
    @Matches(
      /^(\w+_\w+_\w+)(,(\w+_\w+_\w+))*$/,
      {
        message: 'Invalid  Query Ids format. Must be <descriptionPrefix>_<eventId>_<providerId>, separated by commas.',
      }
    )
    ids: string;
  
    // Optionally transform to an array for further use
    @Transform(({ value }) => value.split(','), { toClassOnly: true })
    parsedIds: string[];
  }