import {UploadAvatarDto} from '@domain/dtos';
import {CustomError} from '@domain/errors/custom.error';
import {UploadAvatar} from '@domain/use-cases';
import {createAvatarUseCaseMocks} from '@tests/domain/use-cases/user/avatar.mocks';
import {uploadedAvatarUrl, userEntity, userObj} from '@tests/fixtures';

describe('UploadAvatar use case', () => {
    const {userRepository, imageProcessor, imageStorage} = createAvatarUseCaseMocks();
    const useCase = new UploadAvatar(userRepository, imageProcessor, imageStorage);
    const original = Buffer.from('original-image');
    const processed = Buffer.from('processed-webp');

    beforeEach(() => jest.clearAllMocks());

    test('should process the image, upload it under the user path and save it', async () => {
        imageProcessor.toAvatar.mockResolvedValue(processed);
        imageStorage.upload.mockResolvedValue(uploadedAvatarUrl);
        userRepository.setAvatar.mockResolvedValue(userEntity);

        const result = await useCase.execute(new UploadAvatarDto(original), userObj.id);

        expect(result).toBe(userEntity);
        expect(imageProcessor.toAvatar).toHaveBeenCalledWith(original);
        expect(imageStorage.upload).toHaveBeenCalledWith(
            processed,
            `users/${userObj.id}/avatar`
        );
        expect(userRepository.setAvatar).toHaveBeenCalledWith(userObj.id, {
            avatarKey: null,
            avatarUrl: uploadedAvatarUrl,
        });
    });

    test('should not upload anything when the image is rejected', async () => {
        imageProcessor.toAvatar.mockRejectedValue(CustomError.badRequest('bad image'));

        await expect(
            useCase.execute(new UploadAvatarDto(original), userObj.id)
        ).rejects.toThrow('bad image');
        expect(imageStorage.upload).not.toHaveBeenCalled();
        expect(userRepository.setAvatar).not.toHaveBeenCalled();
    });

    test('should not save the user when the storage upload fails', async () => {
        imageProcessor.toAvatar.mockResolvedValue(processed);
        imageStorage.upload.mockRejectedValue(CustomError.badGateway('storage failed'));

        await expect(
            useCase.execute(new UploadAvatarDto(original), userObj.id)
        ).rejects.toThrow('storage failed');
        expect(userRepository.setAvatar).not.toHaveBeenCalled();
    });
});
