import request from 'supertest';
import {AVATAR_ERRORS, AVATAR_UPLOAD} from '@domain/constants/avatar.constants';
import {
    registerAndGetToken,
    setupUserRoutes,
} from '@tests/presentation/user/routes/setup';
import {testServer} from '@tests/test-server';

describe('avatar upload rate limit', () => {
    setupUserRoutes();

    test('should return 429 after too many uploads from the same user', async () => {
        const auth = `Bearer ${await registerAndGetToken()}`;
        const upload = () =>
            request(testServer.app)
                .post('/api/user/me/avatar/upload')
                .set('Authorization', auth);

        for (let attempt = 0; attempt < AVATAR_UPLOAD.RATE_LIMIT_MAX; attempt++)
            await upload().expect(400);

        const {body} = await upload().expect(429);

        expect(body).toEqual({
            success: false,
            error: {message: AVATAR_ERRORS.TOO_MANY_UPLOADS},
        });
    });
});
