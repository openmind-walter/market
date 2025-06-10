import { Type } from 'class-transformer';
import { ValidateNested, IsArray, IsNumberString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateBookmakerOddsDto {
  @ApiProperty({ description: 'Selection ID', type: String })
  @IsNumberString()
  selectionId: number;

  @ApiProperty()
  backPrice: number;

  @ApiProperty()
  layPrice: number;

  @ApiProperty()
  backVolume: number;

  @ApiProperty()
  layVolume: number;
}

export class UpdateBookmakerOddsListDto {
  @ApiProperty({
    type: UpdateBookmakerOddsDto,
    isArray: true,
    description: 'Array of bookmaker odds updates',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateBookmakerOddsDto)
  runners: UpdateBookmakerOddsDto[];
}
