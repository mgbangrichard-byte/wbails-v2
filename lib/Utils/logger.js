/**
 * File: lib/Utils/logger.js
 * Purpose: Utility module for logger inside Gitplog.
 */












// Module imports.
import P from 'pino';
export default P({ timestamp: () => `,"time":"${new Date().toJSON()}"` });