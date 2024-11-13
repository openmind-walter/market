import { IsString, IsEnum, IsNotEmpty } from 'class-validator';
import { BetStatus } from 'src/models';



export class GetSettledOrderDto {
  @IsString()
  @IsNotEmpty()
  betIds: string;

  @IsString()
  @IsNotEmpty()
  customerOrderRefs: string;

  @IsString()
  @IsNotEmpty()
  bf_username: string;

  @IsEnum(BetStatus, { message: 'betStatus must be one of SETTLED, LAPSED, CANCELED, VOIDED' })
  betStatus: BetStatus = BetStatus.SETTLED; // Default value if not provided
}
