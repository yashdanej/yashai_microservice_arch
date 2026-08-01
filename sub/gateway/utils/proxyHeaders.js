// gateway/src/utils/proxyHeaders.js
import proxy from 'express-http-proxy';
import logger from '../../shared/logger.js';

export const proxyHeaders = (targetUrl) => {
    return proxy(targetUrl, {
        proxyReqPathResolver: (req) => {
            return req.originalUrl;
        },
        proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
            logger.info(`Proxying request to: ${targetUrl}${srcReq.originalUrl}`);
            logger.info(`Original request headers:`, srcReq.user);
            // 1. Forward IP Address securely
            proxyReqOpts.headers['x-forwarded-for'] = 
                srcReq.headers['x-forwarded-for'] || srcReq.socket.remoteAddress;

            // 2. Forward User-Agent
            if (srcReq.headers['user-agent']) {
                proxyReqOpts.headers['user-agent'] = srcReq.headers['user-agent'];
            }

            // 3. Forward device ID if present in incoming headers
            if (srcReq.headers['x-device-id']) {
                proxyReqOpts.headers['x-device-id'] = srcReq.headers['x-device-id'];
            }

            // 4. If the user was verified by the 'protect' middleware, 
            // inject their identity into headers for downstream services to trust.
            if (srcReq.user) {
                // adding in headers the user details to be used by downstream services
                proxyReqOpts.headers['x-user-id'] = srcReq.user.id;
                proxyReqOpts.headers['x-user-email'] = srcReq.user.email;
                proxyReqOpts.headers['x-user-role'] = srcReq.user.role;
                proxyReqOpts.headers['x-user-is-active'] = srcReq.user.isActive;
                proxyReqOpts.headers['x-user-is-email-verified'] = srcReq.user.isEmailVerified;
            }

            return proxyReqOpts;
        }
    });
};