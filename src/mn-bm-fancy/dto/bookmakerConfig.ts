
export class BookmakerConfigDto {
  marketId: string;
  internalMarketId: string;
  startTime: string;
  eventId: string;
  eventName: string;
  eventTypeId: string;
  eventTypeName: string;
  whiteLabelId: number;
  sourceConfigs: {
    all: Omit<Config, 'enabled'>;
    BF: Config;
    SB: Config;
  };


}
export class Config {
  enabled: boolean = true;
  minBetSize: number = 100;
  maxBetSize: number = 3000;
  minVoume: number = 100;
}
