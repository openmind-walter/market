

export interface BookmakerConfigDto {
  marketId: string;
  internalMarketId: string;
  startTime: string;
  eventId: string;
  eventName: string;
  eventTypeId: string;
  eventTypeName: string;
  sourceApi: PreferredSourceAPI;
  whiteLabelId: number;
  sourceConfigs: {
    all: Config;
    BF: Config;
    SB: Config;
  };

}

enum PreferredSourceAPI {
  BF = 'BF',
  SB = 'SB',
}

export interface Config {
  minBetSize: number;
  maxBetSize: number;
  minVoume: number;
  maxVolume: number;
}
