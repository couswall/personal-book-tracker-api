import {createUserRepositoryMock} from '@tests/setup/userRepository.mock';
import {ImageProcessor, ImageStorage} from '@config/interfaces';

export const createAvatarUseCaseMocks = () => {
    const userRepository = createUserRepositoryMock();
    const imageStorage: jest.Mocked<ImageStorage> = {
        upload: jest.fn(),
        delete: jest.fn(),
    };
    const imageProcessor: jest.Mocked<ImageProcessor> = {
        toAvatar: jest.fn(),
    };

    return {userRepository, imageStorage, imageProcessor};
};
