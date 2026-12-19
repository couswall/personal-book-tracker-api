import {ImageProcessor, ImageStorage} from '@config/interfaces';
import {AVATAR_STORAGE} from '@domain/constants/avatar.constants';
import {UploadAvatarDto} from '@domain/dtos';
import {UserEntity} from '@domain/entities/user.entity';
import {UserRepository} from '@domain/repositories/user.repository';
import {UploadAvatarUseCase} from '@domain/use-cases/interfaces/user.interfaces';

export class UploadAvatar implements UploadAvatarUseCase {
    constructor(
        private readonly repository: UserRepository,
        private readonly imageProcessor: ImageProcessor,
        private readonly imageStorage: ImageStorage
    ) {}

    async execute({image}: UploadAvatarDto, userId: number): Promise<UserEntity> {
        const avatar = await this.imageProcessor.toAvatar(image);
        const avatarUrl = await this.imageStorage.upload(
            avatar,
            AVATAR_STORAGE.userAvatarPath(userId)
        );

        return this.repository.setAvatar(userId, {avatarKey: null, avatarUrl});
    }
}
