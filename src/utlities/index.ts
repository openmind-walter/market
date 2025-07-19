
export function isOnDev()
{
    return process.env.API_SERVER_URL?.includes('dev')  || process.env.API_SERVER_URL?.includes('localhost') 
}

export * from './cachedKeys';

 