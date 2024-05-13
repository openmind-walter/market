import { MarketFilter, MarketProjection } from "./bfApiTypes";
import { Operation } from "./operation";



export class BfResponseCacheKey {
  filter: MarketFilter
  operation: Operation;
  marketProjection?: MarketProjection[]
}
