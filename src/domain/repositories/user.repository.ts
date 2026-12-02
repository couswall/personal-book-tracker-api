import {CreateUserDto, GetUserByIdDto, LoginUserDto} from '@domain/dtos/index';
import {UserEntity} from '@domain/entities/user.entity';

export abstract class UserRepository {
    abstract create(createUserDto: CreateUserDto): Promise<UserEntity>;
    abstract login(loginUserDto: LoginUserDto): Promise<UserEntity>;
    abstract getById(getUserByIdDto: GetUserByIdDto): Promise<UserEntity>;
}
