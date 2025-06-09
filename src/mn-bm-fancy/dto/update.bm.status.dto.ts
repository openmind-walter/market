import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';

export class UpdateBookmakerStatusDto {
  @ApiProperty({ enum: ['BALL_RUNNING', 'SUSPENDED', 'OPEN'] })
  @IsEnum(['BALL_RUNNING', 'SUSPENDED', 'OPEN'], {
    message: 'status must be either BALL_RUNNING or SUSPENDED',
  })
  status: 'BALL_RUNNING' | 'SUSPENDED' | 'OPEN';
}
