export interface  OrderMarket {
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
    MARKETID: string;
    MARKETNAME: string;
    MARKETSTARTTIME: string;
    PARENTEVENTNAME: string;
    RUNNERS: Runner[];
    VENUE: string;
  }
  
  interface Runner {
    handicap: number;
    metadata: Record<string, unknown>;
    runnerName: string;
    selectionId: number;
    sortPriority: number;
  }