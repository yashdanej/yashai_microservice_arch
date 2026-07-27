// send incoming request headers to the target service
// I want to send ip address, user-agent, and any other headers from the incoming request to the target service. This is useful for logging, analytics, and security purposes.

import proxy from 'express-http-proxy';
import logger from '../../shared/logger.js';

export const proxyHeaders = (targetUrl) => {
    return proxy(targetUrl, {
        proxyReqPathResolver: (req) => {
            return req.originalUrl;
        },
        proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
            logger.info(`Proxying request to: ${targetUrl}${srcReq.originalUrl}`);
            // Forward the client's IP address
            proxyReqOpts.headers['X-Forwarded-For'] = srcReq.connection.remoteAddress;
            
            // Forward the User-Agent header
            if (srcReq.headers['user-agent']) {
                proxyReqOpts.headers['User-Agent'] = srcReq.headers['user-agent'];
            }

            // Forward any other headers as needed
            // Example: proxyReqOpts.headers['Authorization'] = srcReq.headers['Authorization'];

            return proxyReqOpts;
        }
    });
};