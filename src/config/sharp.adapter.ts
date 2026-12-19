import sharp from 'sharp';
import {ImageProcessor} from '@config/interfaces';
import {AVATAR_ERRORS, AVATAR_UPLOAD} from '@domain/constants/avatar.constants';
import {CustomError} from '@domain/errors/custom.error';

export class SharpAdapter implements ImageProcessor {
    async toAvatar(image: Buffer): Promise<Buffer> {
        // The pixel limit is checked by hand, so an oversized image gets its own message.
        const pipeline = sharp(image, {limitInputPixels: false});
        const metadata = await pipeline.metadata().catch(() => undefined);

        if (!metadata?.format || !AVATAR_UPLOAD.ALLOWED_FORMATS.includes(metadata.format))
            throw CustomError.badRequest(AVATAR_ERRORS.INVALID_IMAGE);

        if (
            (metadata.width ?? 0) * (metadata.height ?? 0) >
            AVATAR_UPLOAD.MAX_INPUT_PIXELS
        )
            throw CustomError.badRequest(AVATAR_ERRORS.IMAGE_TOO_LARGE);

        try {
            return await pipeline
                .rotate()
                .resize(AVATAR_UPLOAD.OUTPUT_SIZE, AVATAR_UPLOAD.OUTPUT_SIZE, {
                    fit: 'cover',
                })
                .webp({quality: AVATAR_UPLOAD.OUTPUT_QUALITY})
                .toBuffer();
        } catch {
            throw CustomError.badRequest(AVATAR_ERRORS.INVALID_IMAGE);
        }
    }
}
