import {SelectAvatarDto} from '@domain/dtos';
import {SelectAvatar} from '@domain/use-cases';
import {createAvatarUseCaseMocks} from '@tests/domain/use-cases/user/avatar.mocks';
import {userEntity, userObj} from '@tests/fixtures';

describe('SelectAvatar use case', () => {
    const {userRepository, imageStorage} = createAvatarUseCaseMocks();
    const useCase = new SelectAvatar(userRepository, imageStorage);
    const dto = new SelectAvatarDto('felix');

    beforeEach(() => {
        jest.clearAllMocks();
        userRepository.setAvatar.mockResolvedValue(userEntity);
    });

    test('should save the key and clear any uploaded picture', async () => {
        const result = await useCase.execute(dto, userObj.id);

        expect(result).toBe(userEntity);
        expect(userRepository.setAvatar).toHaveBeenCalledWith(userObj.id, {
            avatarKey: 'felix',
            avatarUrl: null,
        });
        expect(imageStorage.delete).toHaveBeenCalledWith(`users/${userObj.id}/avatar`);
    });

    test('should still succeed when deleting the old upload fails', async () => {
        imageStorage.delete.mockRejectedValue(new Error('cloudinary down'));

        await expect(useCase.execute(dto, userObj.id)).resolves.toBe(userEntity);
    });

    test('should not touch storage when saving the key fails', async () => {
        userRepository.setAvatar.mockRejectedValue(new Error('db down'));

        await expect(useCase.execute(dto, userObj.id)).rejects.toThrow('db down');
        expect(imageStorage.delete).not.toHaveBeenCalled();
    });
});
