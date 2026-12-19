import {rateLimit} from 'express-rate-limit';
import {AVATAR_ERRORS, AVATAR_UPLOAD} from '@domain/constants/avatar.constants';
import {CustomError} from '@domain/errors/custom.error';

export const createAvatarUploadLimiter = () =>
    rateLimit({
        windowMs: AVATAR_UPLOAD.RATE_LIMIT_WINDOW_MS,
        limit: AVATAR_UPLOAD.RATE_LIMIT_MAX,
        standardHeaders: 'draft-8',
        legacyHeaders: false,
        keyGenerator: (_req, res) => `user-${res.locals.userId}`,
        handler: (_req, res) =>
            CustomError.handleError(
                CustomError.tooManyRequests(AVATAR_ERRORS.TOO_MANY_UPLOADS),
                res
            ),
    });
