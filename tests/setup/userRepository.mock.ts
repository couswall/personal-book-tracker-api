import {UserRepository} from '@domain/repositories/user.repository';

export const createUserRepositoryMock = (): jest.Mocked<UserRepository> => ({
    create: jest.fn(),
    login: jest.fn(),
    getById: jest.fn(),
    setAvatar: jest.fn(),
});
