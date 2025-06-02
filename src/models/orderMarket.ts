export interface OrderMarket {
  MARKETID: string;
  MARKETNAME: string;
  EVENTID: string;
  MARKETSTARTTIME: string;
  PARENTEVENTNAME: string;
  RUNNERS: Runner[];
  VENUE: string;
  COMPETITIONNAME: string;
  DESCRIPTION: {
    bettingType: string;
    marketType: string;
  };
  EVENTNAME: string;
  EVENTTYPE: {
    id: number;
    name: string;
  };

}

interface Runner {
  handicap: number;
  metadata: Record<string, unknown>;
  runnerName: string;
  selectionId: number;
  sortPriority: number;
}