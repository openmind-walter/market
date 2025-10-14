export default {
  fancy: {
    topic: "sb_fancy_",
    eventTtl: 3600,
  },
  bookMaker: {
    topic: "sb_bookmaker_",
    eventTtl: 3600,
  },
  redis: {
    client: {
      clientBackend: process.env.REDIS_BE_URL + "_redis_BE",
      clientFrontEnd: process.env.REDIS_FE_URL + "_redis_FE"
    }
  },
  sbHashKey: 'sb_hash_set',
  sb_service_id: 'SB001',
  bf_bm_service_id: 'BF001',
  liveMatchKey: 'live_match',
  mn_service_id: 'MN001',
  mnHashKey: 'mn_hash_set',
}
