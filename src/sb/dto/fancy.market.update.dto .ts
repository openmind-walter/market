import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsInt, IsNumber, IsOptional, IsPositive, IsString, Min } from "class-validator";



export enum FancyMaraketStaus {
    ACTIVE = "ACTIVE",
    BALL_RUNNING = "BALL_RUNNING",
    CLOSED = "CLOSED",
    SUSPENDED = "SUSPENDED",
    REMOVED = "REMOVED"
}

export class FancyMarketUpdateDto {
    @ApiProperty({ description: 'Auto suspend time of the market', required: false })
    @IsOptional()
    @IsString()
    auto_suspend_time: string;

    @ApiProperty({ description: 'Market ID', required: false })
    @IsInt()
    @Min(1, { message: 'Market ID must be a positive integer' })
    marketId: string;

    @ApiProperty({ description: 'Event ID', required: false })
    @IsOptional()
    @IsString()
    eventId: string;

    @ApiProperty({ description: 'Market name', required: false })
    @IsOptional()
    @IsString()
    marketName: string;

    @ApiProperty({ description: 'Priority', required: false })
    @IsOptional()
    @IsInt()
    @Min(0, { message: 'Priority must be a non-negative integer' })
    priority: number;

    @ApiProperty({ description: 'Minimum bet size', required: false })
    @IsOptional()
    @IsNumber()
    @IsPositive({ message: 'Minimum bet size must be a positive number' })
    minBetSize: number;

    @ApiProperty({ description: 'Maximum bet size', required: false })
    @IsOptional()
    @IsNumber()
    @IsPositive({ message: 'Maximum bet size must be a positive number' })
    maxBetSize: number;

    @ApiProperty({ description: 'Maximum market volume', required: false })
    @IsOptional()
    @IsNumber()
    @IsPositive({ message: 'Maximum market volume must be a positive number' })
    maxMarketVolume: number;

    @ApiProperty({ description: 'Yes price', required: false })
    @IsOptional()
    @IsNumber()
    priceYes: number;

    @ApiProperty({ description: 'No price', required: false })
    @IsOptional()
    @IsNumber()
    priceNo: number;

    @ApiProperty({ description: 'Yes spread', required: false })
    @IsOptional()
    @IsNumber()
    spreadYes: number;

    @ApiProperty({ description: 'No spread', required: false })
    @IsOptional()
    @IsNumber()
    spreadNo: number;

    @ApiPropertyOptional({ description: 'Price result' })
    @IsOptional()
    @IsNumber()
    priceResult?: number;

    @ApiProperty({ description: 'Market status', required: true })
    @IsEnum(FancyMaraketStaus, { message: 'Invalid market status' })
    status: FancyMaraketStaus;

    @ApiProperty({ description: 'In-play flag', required: true })
    @IsInt()
    @IsOptional()
    @Min(0, { message: 'In-play must be 0 or a positive integer' })
    in_play: number;

    @ApiProperty({ description: 'Is active flag', required: true })
    @IsInt()
    @IsOptional()
    @Min(0, { message: 'Is active must be 0 or a positive integer' })
    is_active: number;

    @ApiProperty({ description: 'Bet allow flag', required: true })
    @IsInt()
    @IsOptional()
    @Min(0, { message: 'Bet allow must be 0 or a positive integer' })
    bet_allow: number;

    @ApiProperty({ description: ' fancy id flag', required: false })
    @IsOptional()
    fancy_id: string

}
