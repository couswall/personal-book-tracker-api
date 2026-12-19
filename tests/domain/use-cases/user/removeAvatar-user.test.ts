import {GetUserByIdDto} from '@domain/dtos';
import {GetMyProfile, RemoveAvatar} from '@domain/use-cases';
import {createAvatarUseCaseMocks} from '@tests/domain/use-cases/user/avatar.mocks';
import {userEntity, userObj} from '@tests/fixtures';

describe('RemoveAvatar use case', () => {
    const {userRepository, imageStorage} = createAvatarUseCaseMocks();
    const useCase = new RemoveAvatar(userRepository, imageStorage);

    beforeEach(() => jest.clearAllMocks());

    test('should clear the avatar and delete the uploaded picture', async () => {
        userRepository.setAvatar.mockResolvedValue(userEntity);

        const result = await useCase.execute(userObj.id);

        expect(result).toBe(userEntity);
        expect(userRepository.setAvatar).toHaveBeenCalledWith(userObj.id, {
            avatarKey: null,
            avatarUrl: null,
        });
        expect(imageStorage.delete).toHaveBeenCalledWith(`users/${userObj.id}/avatar`);
    });
});

describe('GetMyProfile use case', () => {
    const {userRepository} = createAvatarUseCaseMocks();

    test('should return the authenticated user', async () => {
        userRepository.getById.mockResolvedValue(userEntity);

        const result = await new GetMyProfile(userRepository).execute(userObj.id);

        expect(result).toBe(userEntity);
        expect(userRepository.getById).toHaveBeenCalledWith(
            new GetUserByIdDto(userObj.id)
        );
    });
});
