import {CloudinaryAdapter} from '@config/cloudinary.adapter';
import {envs} from '@config/envs';
import {AVATAR_ERRORS} from '@domain/constants/avatar.constants';
import {CustomError} from '@domain/errors/custom.error';

type UploadCallback = (error?: unknown, result?: unknown) => void;

const mockConfig = jest.fn();
const mockDestroy = jest.fn();
const mockEnd = jest.fn();
const mockUploadOutcome: {error?: unknown; result?: unknown} = {};
const mockUploadStream = jest.fn((_options: unknown, callback: UploadCallback) => {
    callback(mockUploadOutcome.error, mockUploadOutcome.result);
    return {end: mockEnd};
});

jest.mock('cloudinary', () => ({
    v2: {
        config: (options: unknown) => mockConfig(options),
        uploader: {
            upload_stream: (options: unknown, callback: UploadCallback) =>
                mockUploadStream(options, callback),
            destroy: (publicId: string, options: unknown) =>
                mockDestroy(publicId, options),
        },
    },
}));

describe('CloudinaryAdapter', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockUploadOutcome.error = undefined;
        mockUploadOutcome.result = undefined;
    });

    test('should configure Cloudinary with the env credentials over https', () => {
        new CloudinaryAdapter();

        expect(mockConfig).toHaveBeenCalledWith({
            cloud_name: envs.CLOUDINARY_CLOUD_NAME,
            api_key: envs.CLOUDINARY_API_KEY,
            api_secret: envs.CLOUDINARY_API_SECRET,
            secure: true,
        });
    });

    test('upload() should send the buffer under the env folder and return its url', async () => {
        const image = Buffer.from('webp-bytes');
        mockUploadOutcome.result = {
            secure_url: 'https://cdn/avatar.webp',
            public_id: 'book-tracker/test/users/1/avatar',
        };

        const result = await new CloudinaryAdapter().upload(image, 'users/1/avatar');

        expect(result).toBe('https://cdn/avatar.webp');
        expect(mockEnd).toHaveBeenCalledWith(image);
        expect(mockUploadStream).toHaveBeenCalledWith(
            {
                public_id: 'book-tracker/test/users/1/avatar',
                resource_type: 'image',
                allowed_formats: ['webp'],
                overwrite: true,
                invalidate: true,
            },
            expect.any(Function)
        );
    });

    test('upload() should reject with a generic 502 error when Cloudinary fails', async () => {
        mockUploadOutcome.error = {message: 'Invalid api_key', http_code: 401};

        const promise = new CloudinaryAdapter().upload(
            Buffer.from('x'),
            'users/1/avatar'
        );

        await expect(promise).rejects.toEqual(
            CustomError.badGateway(AVATAR_ERRORS.STORAGE_FAILED)
        );
    });

    test('upload() should reject when Cloudinary returns no result', async () => {
        const promise = new CloudinaryAdapter().upload(
            Buffer.from('x'),
            'users/1/avatar'
        );

        await expect(promise).rejects.toThrow(AVATAR_ERRORS.STORAGE_FAILED);
    });

    test('delete() should destroy the image under the env folder and invalidate the CDN cache', async () => {
        mockDestroy.mockResolvedValue({result: 'ok'});

        await new CloudinaryAdapter().delete('users/1/avatar');

        expect(mockDestroy).toHaveBeenCalledWith('book-tracker/test/users/1/avatar', {
            resource_type: 'image',
            invalidate: true,
        });
    });
});
