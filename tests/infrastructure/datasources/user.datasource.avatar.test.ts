import {prisma, prismaError} from '@tests/setup';
import {CustomError} from '@domain/errors/custom.error';
import {ERROR_MESSAGES} from '@infrastructure/constants';
import {UserDatasourceImpl} from '@infrastructure/datasources/user.datasource.impl';
import {userObj, userWithAvatarKey} from '@tests/fixtures';

describe('user.datasource.impl setAvatar()', () => {
    const datasource = new UserDatasourceImpl();
    const avatar = {avatarKey: userWithAvatarKey.avatarKey, avatarUrl: null};

    beforeEach(() => jest.clearAllMocks());

    test('should write both avatar columns of the active user', async () => {
        jest.mocked(prisma.user.update).mockResolvedValue(userWithAvatarKey);

        const result = await datasource.setAvatar(userObj.id, avatar);

        expect(prisma.user.update).toHaveBeenCalledWith({
            where: {id: userObj.id, deletedAt: null},
            data: avatar,
        });
        expect(result.avatarKey).toBe('felix');
        expect(result.avatarUrl).toBeNull();
    });

    test('should throw a 404 error when the user does not exist', async () => {
        jest.mocked(prisma.user.update).mockRejectedValue(prismaError('P2025'));

        await expect(datasource.setAvatar(userObj.id, avatar)).rejects.toEqual(
            CustomError.notFound(ERROR_MESSAGES.USER.GET_BY_ID.NO_EXISTING)
        );
    });

    test('should rethrow unexpected errors', async () => {
        const error = new Error('connection lost');
        jest.mocked(prisma.user.update).mockRejectedValue(error);

        await expect(datasource.setAvatar(userObj.id, avatar)).rejects.toBe(error);
    });
});
