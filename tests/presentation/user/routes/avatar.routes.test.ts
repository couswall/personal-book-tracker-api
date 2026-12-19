import request from 'supertest';
import {AVATAR_KEYS} from '@domain/constants/avatar.constants';
import {VALIDATION_MESSAGES} from '@domain/dtos/shared';
import {
    mockImageStorage,
    registerAndGetToken,
    setupUserRoutes,
} from '@tests/presentation/user/routes/setup';
import {testServer} from '@tests/test-server';

const AVATAR_URL = '/api/user/me/avatar';

describe('avatar endpoints', () => {
    setupUserRoutes();

    test('POST /api/auth/register should create the user without an avatar', async () => {
        const {body} = await request(testServer.app)
            .post('/api/auth/register')
            .send({
                fullName: 'New Reader',
                username: 'new_reader',
                email: 'new@reader.com',
                password: 'Password$1234',
            })
            .expect(201);

        expect(Object.keys(body.data.user).sort()).toEqual([
            'avatarKey',
            'avatarUrl',
            'createdAt',
            'email',
            'fullName',
            'id',
            'username',
        ]);
        expect(body.data.user.avatarKey).toBeNull();
        expect(body.data.user.avatarUrl).toBeNull();
    });

    test('GET /api/user/me should require a token', async () => {
        const {body} = await request(testServer.app).get('/api/user/me').expect(401);

        expect(body.success).toBe(false);
    });

    test('PUT should save the key, and GET /api/user/me should return it', async () => {
        const auth = `Bearer ${await registerAndGetToken()}`;

        const {body} = await request(testServer.app)
            .put(AVATAR_URL)
            .set('Authorization', auth)
            .send({avatarKey: 'felix'})
            .expect(200);
        expect(body.data.user.avatarKey).toBe('felix');
        expect(mockImageStorage.delete).toHaveBeenCalledWith(
            `users/${body.data.user.id}/avatar`
        );

        const profile = await request(testServer.app)
            .get('/api/user/me')
            .set('Authorization', auth)
            .expect(200);
        expect(profile.body.data.user).toEqual(
            expect.objectContaining({
                username: 'testing_user',
                avatarKey: 'felix',
                avatarUrl: null,
            })
        );
        expect(profile.body.data.user).not.toHaveProperty('password');
    });

    test('PUT should reject an unknown key', async () => {
        const auth = `Bearer ${await registerAndGetToken()}`;

        const {body} = await request(testServer.app)
            .put(AVATAR_URL)
            .set('Authorization', auth)
            .send({avatarKey: 'unknown'})
            .expect(400);

        expect(body.error.message).toBe(
            VALIDATION_MESSAGES.oneOf('avatarKey', AVATAR_KEYS)
        );
    });

    test('PUT should require a token', async () => {
        const {body} = await request(testServer.app)
            .put(AVATAR_URL)
            .send({avatarKey: 'felix'})
            .expect(401);

        expect(body.success).toBe(false);
    });

    test('DELETE should clear the avatar', async () => {
        const auth = `Bearer ${await registerAndGetToken()}`;
        await request(testServer.app)
            .put(AVATAR_URL)
            .set('Authorization', auth)
            .send({avatarKey: 'felix'})
            .expect(200);

        const {body} = await request(testServer.app)
            .delete(AVATAR_URL)
            .set('Authorization', auth)
            .expect(200);

        expect(body.data.user.avatarKey).toBeNull();
        expect(body.data.user.avatarUrl).toBeNull();
    });
});
