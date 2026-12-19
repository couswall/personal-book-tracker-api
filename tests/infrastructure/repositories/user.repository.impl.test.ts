import {UserDatasource} from '@domain/datasources/user.datasource';
import {CreateUserDto, GetUserByIdDto, LoginUserDto} from '@domain/dtos';
import {UserEntity} from '@domain/entities/user.entity';
import {UserRepositoryImpl} from '@infrastructure/repositories/user.repository.impl';
import {createUserDtoObj, loginUserDtoObj, userEntity, userObj} from '@tests/fixtures';

describe('user.repository.impl tests', () => {
    const mockUserDatasource: jest.Mocked<UserDatasource> = {
        create: jest.fn(),
        login: jest.fn(),
        getById: jest.fn(),
        setAvatar: jest.fn(),
    };

    const userDatasourceImpl = new UserRepositoryImpl(mockUserDatasource);

    test('create() should call datasource.create() and return a UserEntity', async () => {
        const [, dto] = CreateUserDto.create(createUserDtoObj);
        if (!dto) throw new Error();

        mockUserDatasource.create.mockResolvedValue(userEntity);

        const result = await userDatasourceImpl.create(dto);

        expect(result).toBeInstanceOf(UserEntity);
        expect(mockUserDatasource.create).toHaveBeenCalledWith(dto);
    });

    test('login() should call datasource.login() and return a UserEntity', async () => {
        const [, dto] = LoginUserDto.create(loginUserDtoObj);
        if (!dto) throw new Error();

        mockUserDatasource.login.mockResolvedValue(userEntity);

        const result = await userDatasourceImpl.login(dto);

        expect(result).toBeInstanceOf(UserEntity);
        expect(mockUserDatasource.login).toHaveBeenCalledWith(dto);
    });

    test('getById() should call datasource.getById() and return a UserEntity', async () => {
        const [, dto] = GetUserByIdDto.create(userObj.id);
        if (!dto) throw new Error();

        mockUserDatasource.getById.mockResolvedValue(userEntity);

        const result = await userDatasourceImpl.getById(dto);

        expect(result).toBeInstanceOf(UserEntity);
        expect(mockUserDatasource.getById).toHaveBeenCalledWith(dto);
    });

    test('setAvatar() should delegate to the datasource', async () => {
        const avatar = {avatarKey: null, avatarUrl: 'https://cdn.test/a.webp'};
        mockUserDatasource.setAvatar.mockResolvedValue(userEntity);

        const result = await userDatasourceImpl.setAvatar(userObj.id, avatar);

        expect(result).toBe(userEntity);
        expect(mockUserDatasource.setAvatar).toHaveBeenCalledWith(userObj.id, avatar);
    });
});
