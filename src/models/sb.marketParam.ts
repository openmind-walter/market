export class SbMarketParam {
    eventId: string;
    providerId: string;
    descriptionPrefix: string;

    constructor(eventId: string, providerId: string, descriptionPrefix: string) {
        this.eventId = eventId;
        this.providerId = providerId;
        this.descriptionPrefix = descriptionPrefix;
    }
}

export function getSbMarketParam(ids: string): SbMarketParam[] {
    if (!ids) return [];

    return ids.split(',').map(id => {
        const [descriptionPrefix, eventId, providerId] = id.split('_');
        return new SbMarketParam(eventId, providerId, descriptionPrefix || '');
    });
}
