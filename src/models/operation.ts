export enum Operation {
  LIST_EVENT_TYPES = 'listEventTypes', //List events operation.
  LIST_COMPETITIONS = 'listCompetitions', //List competitions operation.
  LIST_EVENTS = 'listEvents', //List events operation.
  LIST_MARKET_TYPES = 'listMarketTypes', // List market types operation.
  LIST_MARKET_CATALOGUE = 'listMarketCatalogue', //List market catalogue operation.
  LIST_MARKET_BOOK = 'listMarketBook', // List market book operation.
}

export const isCacheable = (operation: Operation) => {
  return [
    Operation.LIST_EVENT_TYPES,
    Operation.LIST_COMPETITIONS,
    Operation.LIST_EVENTS,
    Operation.LIST_MARKET_TYPES,
    Operation.LIST_MARKET_CATALOGUE,
    Operation.LIST_MARKET_BOOK,
  ].includes(operation);
};
