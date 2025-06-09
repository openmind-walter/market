import { IsUUID, IsString, IsNumberString } from 'class-validator';

export class GetBookmakerMarketParams {

    @IsString()
    eventId: string;

    @IsString()
    internalMarketId: string;

    @IsNumberString()
    whiteLabelId: string; 
}