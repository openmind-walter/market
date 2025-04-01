import { OrderMarket } from "src/models/orderMarket";

export interface OrderMarketDto {

    marketId: string;
    marketName: string;
    marketStartTime: string;
    parentEventName: string;
    runners: Runner[];
    venue: string;
    competitionName: string;
    description: {
        bettingType: string;
        marketType: string;
    };
    eventName: string;
    eventType: {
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

export const mapToOrderMarketDto = (data: OrderMarket[]): OrderMarketDto[] => {
    return data.map(event => ({
        competitionName: event.COMPETITIONNAME,
        description: {
            bettingType: event.DESCRIPTION.bettingType,
            marketType: event.DESCRIPTION.marketType,
        },
        eventName: event.EVENTNAME,
        eventType: {
            id: event.EVENTTYPE.id,
            name: event.EVENTTYPE.name,
        },
        marketId: event.MARKETID,
        marketName: event.MARKETNAME,
        marketStartTime: event.MARKETSTARTTIME,
        parentEventName: event.PARENTEVENTNAME,
        runners: event.RUNNERS.map((runner: { [key: string]: any }) => ({
            handicap: runner.handicap,
            metadata: runner.metadata,
            runnerName: runner.runnerName,
            selectionId: runner.selectionId,
            sortPriority: runner.sortPriority,
        })),
        venue: event.VENUE,
    }));
};
