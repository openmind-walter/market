import { IsNotEmpty, IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class BookMakerSettleDto {
  @ApiProperty()
  @IsNotEmpty()
  selectionId: string;
  @ApiProperty()
  @IsString()
  runnerName: string;
}
