export * from './bfApiTypes';
export * from './bfResponseCacheKey';
export * from './operation';



export class ActiveBookmakerWL {
    DOMAIN_NAME: string;
    BOOKMAKER_IDS: string
}


export class MarketEvent {
    id: string;
    name: string;
    competitionName?: string;
    countryCode: string
    timezone: string
    venue?: string
    openDate: string
}
