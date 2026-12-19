import {GetUserByIdDto} from '@domain/dtos';
import {UserEntity} from '@domain/entities/user.entity';
import {UserRepository} from '@domain/repositories/user.repository';
import {GetMyProfileUseCase} from '@domain/use-cases/interfaces/user.interfaces';

export class GetMyProfile implements GetMyProfileUseCase {
    constructor(private readonly repository: UserRepository) {}

    execute(userId: number): Promise<UserEntity> {
        return this.repository.getById(new GetUserByIdDto(userId));
    }
}
