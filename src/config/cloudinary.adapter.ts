import {v2 as cloudinary} from 'cloudinary';
import {envs} from '@config/envs';
import {ImageStorage} from '@config/interfaces';
import {logger} from '@config/logger';
import {AVATAR_ERRORS, AVATAR_STORAGE} from '@domain/constants/avatar.constants';
import {CustomError} from '@domain/errors/custom.error';

export class CloudinaryAdapter implements ImageStorage {
    private readonly rootFolder = `${AVATAR_STORAGE.ROOT_FOLDER}/${envs.NODE_ENV}`;

    constructor() {
        cloudinary.config({
            cloud_name: envs.CLOUDINARY_CLOUD_NAME,
            api_key: envs.CLOUDINARY_API_KEY,
            api_secret: envs.CLOUDINARY_API_SECRET,
            secure: true,
        });
    }

    private publicId(path: string): string {
        return `${this.rootFolder}/${path}`;
    }

    upload(image: Buffer, path: string): Promise<string> {
        return new Promise((resolve, reject) => {
            cloudinary.uploader
                .upload_stream(
                    {
                        public_id: this.publicId(path),
                        resource_type: 'image',
                        allowed_formats: [AVATAR_STORAGE.STORED_FORMAT],
                        overwrite: true,
                        invalidate: true,
                    },
                    (error, result) => {
                        if (error || !result) {
                            logger.error('Cloudinary upload failed', {err: error});
                            reject(CustomError.badGateway(AVATAR_ERRORS.STORAGE_FAILED));
                            return;
                        }
                        resolve(result.secure_url);
                    }
                )
                .end(image);
        });
    }

    // Deleting a path that holds no image is not an error.
    async delete(path: string): Promise<void> {
        await cloudinary.uploader.destroy(this.publicId(path), {
            resource_type: 'image',
            invalidate: true,
        });
    }
}
