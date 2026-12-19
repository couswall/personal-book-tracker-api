import {ImageStorage} from '@config/interfaces';
import {UserEntity} from '@domain/entities/user.entity';
import {UserRepository} from '@domain/repositories/user.repository';
import {RemoveAvatarUseCase} from '@domain/use-cases/interfaces/user.interfaces';
import {removeUploadedAvatar} from '@domain/use-cases/user/avatar.helpers';

export class RemoveAvatar implements RemoveAvatarUseCase {
    constructor(
        private readonly repository: UserRepository,
        private readonly imageStorage: ImageStorage
    ) {}

    async execute(userId: number): Promise<UserEntity> {
        const user = await this.repository.setAvatar(userId, {
            avatarKey: null,
            avatarUrl: null,
        });
        await removeUploadedAvatar(this.imageStorage, userId);

        return user;
    }
}
