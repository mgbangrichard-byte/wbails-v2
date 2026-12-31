/**
 * File: lib/Defaults/ban-checker.js
 * Purpose: Gitplog module for ban checker.
 */












// Module imports.
import { createHash } from 'crypto';

// Exported value: MOBILE_ENDPOINT.
export const MOBILE_ENDPOINT =
  process.env.GITPLOG_MOBILE_ENDPOINT || 'g.whatsapp.net';

// Exported value: MOBILE_PORT.
export const MOBILE_PORT = Number(
  process.env.GITPLOG_MOBILE_PORT || 443
);

// Exported value: WA_VERSION.
export const WA_VERSION =
  process.env.GITPLOG_WA_VERSION || '2.2413.51';


// Exported value: WA_VERSION_HASH.
export const WA_VERSION_HASH = createHash('md5')
  .update(WA_VERSION)
  .digest('hex');


// Exported value: MOBILE_TOKEN.
export const MOBILE_TOKEN = Buffer.from(
  `${process.env.GITPLOG_MOBILE_TOKEN_PREFIX || '0a1mLfGUIBVrMKF1RdvLI5lkRBvof6vn0fD2QRSM'}${WA_VERSION_HASH}`
);

// Exported value: MOBILE_REGISTRATION_ENDPOINT.
export const MOBILE_REGISTRATION_ENDPOINT =
  process.env.GITPLOG_MOBILE_REGISTRATION_ENDPOINT ||
  'https://v.whatsapp.net/v2';

// Exported value: MOBILE_USERAGENT.
export const MOBILE_USERAGENT =
  process.env.GITPLOG_MOBILE_USERAGENT ||
  `WhatsApp/${WA_VERSION} iOS/17.5.1 Device/Apple-iPhone_13`;

// Exported value: GRAPHQL_ENDPOINT.
export const GRAPHQL_ENDPOINT =
  process.env.GITPLOG_GRAPHQL_ENDPOINT ||
  'https://graph.whatsapp.com/graphql';

// Exported value: GRAPHQL_ACCESS_TOKEN.
export const GRAPHQL_ACCESS_TOKEN =
  process.env.GITPLOG_GRAPHQL_ACCESS_TOKEN ||
  'WA|1015890928915437|3201f239340c1c8ec6262a6dad04200e';

// Exported value: GRAPHQL_BAN_STATUS_DOC_ID.
export const GRAPHQL_BAN_STATUS_DOC_ID =
  process.env.GITPLOG_GRAPHQL_BAN_STATUS_DOC_ID ||
  '25573756098908502';

// Exported value: MOBILE_COUNTRY_CODE.
export const MOBILE_COUNTRY_CODE =
  process.env.GITPLOG_PHONE_COUNTRY_CODE || '';
