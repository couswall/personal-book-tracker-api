import {ImageStorage} from '@config/interfaces';
import {SelectAvatarDto} from '@domain/dtos';
import {UserEntity} from '@domain/entities/user.entity';
import {UserRepository} from '@domain/repositories/user.repository';
import {SelectAvatarUseCase} from '@domain/use-cases/interfaces/user.interfaces';
import {removeUploadedAvatar} from '@domain/use-cases/user/avatar.helpers';

export class SelectAvatar implements SelectAvatarUseCase {
    constructor(
        private readonly repository: UserRepository,
        private readonly imageStorage: ImageStorage
    ) {}

    async execute({avatarKey}: SelectAvatarDto, userId: number): Promise<UserEntity> {
        const user = await this.repository.setAvatar(userId, {
            avatarKey,
            avatarUrl: null,
        });
        await removeUploadedAvatar(this.imageStorage, userId);

        return user;
    }
}
