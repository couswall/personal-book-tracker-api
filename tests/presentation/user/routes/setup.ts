import request from 'supertest';
import {ImageStorage} from '@config/interfaces';
import {prisma} from '@data/postgres';
import {createUserDtoObj} from '@tests/fixtures';
import {testServer} from '@tests/test-server';

// Route tests never reach Cloudinary.
export const mockImageStorage: jest.Mocked<ImageStorage> = {
    upload: jest.fn(),
    delete: jest.fn(),
};

jest.mock('@config/cloudinary.adapter', () => ({
    CloudinaryAdapter: jest.fn(() => ({
        upload: (image: Buffer, path: string) => mockImageStorage.upload(image, path),
        delete: (path: string) => mockImageStorage.delete(path),
    })),
}));

export const setupUserRoutes = () => {
    beforeAll(async () => {
        await testServer.start();
    });

    afterAll(() => {
        testServer.close();
    });

    beforeEach(async () => {
        jest.clearAllMocks();
        await prisma.bookshelf.deleteMany();
        await prisma.user.deleteMany();
    });
};

export const registerAndGetToken = async (): Promise<string> => {
    const {body} = await request(testServer.app)
        .post('/api/auth/register')
        .send(createUserDtoObj)
        .expect(201);
    return body.data.token;
};
