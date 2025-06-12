import configuration from "src/configuration";



export class CachedKeys {


  static getFancyEvent(event_id: string) {
    return configuration.fancy.topic + event_id;
  }


  static getBookMakerEvent(event_id: string) {
    return configuration.bookMaker.topic + event_id;
  }

  static getFancyHashField(eventId, wl, serviceId, providerId) {
    return `sb_fancy_${eventId}_${wl}-${serviceId}_${providerId}`;
  }

  static getBookMakerHashField(eventId, wl, serviceId, providerId) {
    return `sb_BM_${eventId}_${wl}-${serviceId}_${providerId}`;
  }

  static getFancyStoreHashField(eventId, wl, serviceId, providerId) {
    return `sb_fancy_store_${eventId}_${wl}-${serviceId}_${providerId}`;
  }

  static getLiveMatchEventHashField(provider,eventId) {
    return `live_match_${provider}_${eventId}`;
  }

  static getMaualMarketHashField(eventId,wl , serviceId,internalMarketId) {
     return `manual_market_${eventId}_${wl}-${serviceId}_${internalMarketId}`
  }
}
