import {NextFunction, Request, Response} from 'express';
import multer from 'multer';
import {logger} from '@config/logger';
import {AVATAR_ERRORS, AVATAR_UPLOAD} from '@domain/constants/avatar.constants';
import {CustomError} from '@domain/errors/custom.error';

const parseSingleAvatar = multer({
    storage: multer.memoryStorage(),
    limits: {fileSize: AVATAR_UPLOAD.MAX_FILE_SIZE_BYTES, files: 1, fields: 0},
}).single(AVATAR_UPLOAD.FIELD_NAME);

const toUploadError = (error: unknown): CustomError => {
    if (!(error instanceof multer.MulterError))
        return CustomError.badRequest(AVATAR_ERRORS.INVALID_UPLOAD);
    if (error.code === 'LIMIT_FILE_SIZE')
        return CustomError.payloadTooLarge(AVATAR_ERRORS.FILE_TOO_LARGE);
    if (error.code === 'LIMIT_UNEXPECTED_FILE' || error.code === 'LIMIT_FILE_COUNT')
        return CustomError.badRequest(AVATAR_ERRORS.UNEXPECTED_FILE);
    return CustomError.badRequest(AVATAR_ERRORS.INVALID_UPLOAD);
};

export const uploadAvatar = (req: Request, res: Response, next: NextFunction) => {
    void parseSingleAvatar(req, res, (error: unknown) => {
        if (!error) {
            next();
            return;
        }

        logger.debug('Avatar upload rejected', {err: error});
        CustomError.handleError(toUploadError(error), res);
    });
};
