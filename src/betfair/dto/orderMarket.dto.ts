import { MarketBettingType } from "src/models";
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
    event:{
        id: string;
        name: string;
    },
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
    handicapLabel?: string;
    handicapValues?: number[];
}

export const mapToOrderMarketDto = (data: OrderMarket[]): OrderMarketDto[] => {
    return data.map(market => ({
        marketId: market.MARKETID,
        marketName: market.MARKETNAME,
        marketStartTime: market.MARKETSTARTTIME,
        parentEventName: market.PARENTEVENTNAME,
            competitionName: market.COMPETITIONNAME,
        description: {
            bettingType: market.DESCRIPTION.bettingType,
            marketType: market.DESCRIPTION.marketType,
        },
        event: {
            id: market.EVENTID,
            name: market.EVENTNAME,
        },
        eventType: {
            id: market.EVENTTYPE.id,
            name: market.EVENTTYPE.name,
        },
        runners: market.RUNNERS.map((runner: { [key: string]: any }) => {
            const maketRunner = {
                handicap: runner.handicap,
                metadata: runner.metadata,
                runnerName: runner.runnerName,
                selectionId: runner.selectionId,
                sortPriority: runner.sortPriority
            }
            return foramtMarketRunner(market.DESCRIPTION.bettingType, market.MARKETNAME, maketRunner as Runner);
        }).sort((a, b) => a?.sortPriority - b?.sortPriority),
        venue: market.VENUE,
    }));
};


function foramtMarketRunner(bettingType, marketName: string, runner: Runner): Runner {
    if (bettingType !=  'ASIAN_HANDICAP_SINGLE_LINE' &&
        bettingType != 'ASIAN_HANDICAP_DOUBLE_LINE') {
        return runner;
    }
    const applySign = marketName == "Goal Lines" ? false : true;
    return {
        ...runner,
        handicapLabel: formatHandicapLabel(runner.handicap, applySign),
        handicapValues: getHandicapValues(runner.handicap),
    }

}



function formatHandicapLabel(h: number, applySign: boolean): string | undefined {
    if (h == undefined) return;
    if (h == 0) return '0.0';
    const absH = Math.abs(h);
    const sign = applySign ? h < 0 ? '-' : '+' : '';
    const decimal = absH % 1;

    if (decimal === 0.25 || decimal === 0.75) {
        const lower = absH - 0.25;
        const upper = absH + 0.25;
        return `${sign}${lower.toFixed(1)} & ${sign}${upper.toFixed(1)}`;
    }

    return `${sign}${absH.toFixed(1)}`;
}



function getHandicapValues(h?: number): number[] {
    if (h == undefined) return [];

    const absH = Math.abs(h);
    const sign = h < 0 ? -1 : 1;
    const decimal = absH % 1;

    if (decimal === 0.25 || decimal === 0.75) {
        const lower = (absH - 0.25) * sign;
        const upper = (absH + 0.25) * sign;
        return [parseFloat(lower.toFixed(2)), parseFloat(upper.toFixed(2))];
    }

    return [parseFloat((absH * sign).toFixed(2))];
}