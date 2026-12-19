import sharp from 'sharp';
import request from 'supertest';
import {AVATAR_ERRORS} from '@domain/constants/avatar.constants';
import {CustomError} from '@domain/errors/custom.error';
import {prisma} from '@data/postgres';
import {uploadedAvatarUrl} from '@tests/fixtures';
import {
    mockImageStorage,
    registerAndGetToken,
    setupUserRoutes,
} from '@tests/presentation/user/routes/setup';
import {testServer} from '@tests/test-server';

const UPLOAD_URL = '/api/user/me/avatar/upload';

describe(`POST ${UPLOAD_URL}`, () => {
    setupUserRoutes();
    let auth = '';

    beforeEach(async () => {
        auth = `Bearer ${await registerAndGetToken()}`;
    });

    const pngImage = () =>
        sharp({create: {width: 600, height: 400, channels: 3, background: '#aa3355'}})
            .png()
            .toBuffer();

    test('should re-encode the image, store it and save the uploaded url', async () => {
        mockImageStorage.upload.mockResolvedValue(uploadedAvatarUrl);

        const {body} = await request(testServer.app)
            .post(UPLOAD_URL)
            .set('Authorization', auth)
            .attach('avatar', await pngImage(), 'me.png')
            .expect(200);

        expect(body.data.user.avatarUrl).toBe(uploadedAvatarUrl);
        const [storedImage, path] = mockImageStorage.upload.mock.calls[0];
        expect((await sharp(storedImage).metadata()).format).toBe('webp');
        expect(path).toBe(`users/${body.data.user.id}/avatar`);

        const saved = await prisma.user.findFirst({where: {id: body.data.user.id}});
        expect(saved?.avatarKey).toBeNull();
        expect(saved?.avatarUrl).toBe(uploadedAvatarUrl);
    });

    test('should require a token', async () => {
        await request(testServer.app)
            .post(UPLOAD_URL)
            .attach('avatar', await pngImage(), 'me.png')
            .expect(401);
        expect(mockImageStorage.upload).not.toHaveBeenCalled();
    });

    test('should return 413 for files larger than 2 MB', async () => {
        const {body} = await request(testServer.app)
            .post(UPLOAD_URL)
            .set('Authorization', auth)
            .attach('avatar', Buffer.alloc(2 * 1024 * 1024 + 1), 'big.png')
            .expect(413);

        expect(body.error.message).toBe(AVATAR_ERRORS.FILE_TOO_LARGE);
    });

    test.each([
        [
            'an SVG',
            Buffer.from(
                '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'
            ),
            'x.svg',
        ],
        ['text renamed to .png', Buffer.from('not really an image'), 'fake.png'],
    ])('should return 400 for %s', async (_label, file, filename) => {
        const {body} = await request(testServer.app)
            .post(UPLOAD_URL)
            .set('Authorization', auth)
            .attach('avatar', file, filename)
            .expect(400);

        expect(body.error.message).toBe(AVATAR_ERRORS.INVALID_IMAGE);
        expect(mockImageStorage.upload).not.toHaveBeenCalled();
    });

    test('should return 400 when no file is sent', async () => {
        const {body} = await request(testServer.app)
            .post(UPLOAD_URL)
            .set('Authorization', auth)
            .expect(400);

        expect(body.error.message).toBe(AVATAR_ERRORS.FILE_REQUIRED);
    });

    test('should return 400 when the file uses another field name', async () => {
        const {body} = await request(testServer.app)
            .post(UPLOAD_URL)
            .set('Authorization', auth)
            .attach('picture', await pngImage(), 'me.png')
            .expect(400);

        expect(body.error.message).toBe(AVATAR_ERRORS.UNEXPECTED_FILE);
    });

    test('should return 400 when extra text fields are sent', async () => {
        const {body} = await request(testServer.app)
            .post(UPLOAD_URL)
            .set('Authorization', auth)
            .field('userId', '999')
            .attach('avatar', await pngImage(), 'me.png')
            .expect(400);

        expect(body.error.message).toBe(AVATAR_ERRORS.INVALID_UPLOAD);
    });

    test('should return 502 and keep the old avatar when storage fails', async () => {
        mockImageStorage.upload.mockRejectedValue(
            CustomError.badGateway(AVATAR_ERRORS.STORAGE_FAILED)
        );

        const {body} = await request(testServer.app)
            .post(UPLOAD_URL)
            .set('Authorization', auth)
            .attach('avatar', await pngImage(), 'me.png')
            .expect(502);

        expect(body.error.message).toBe(AVATAR_ERRORS.STORAGE_FAILED);
    });
});
