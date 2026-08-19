import { claimsHandlers } from './claims.handlers'
import { documentsHandlers, jobsHandlers } from './documents.handlers'

export const handlers = [...claimsHandlers, ...documentsHandlers, ...jobsHandlers]
