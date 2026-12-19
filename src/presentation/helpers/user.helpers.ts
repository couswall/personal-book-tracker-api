import {UserEntity} from '@domain/entities/user.entity';

export type UserResponse = Pick<
    UserEntity,
    'id' | 'fullName' | 'username' | 'email' | 'avatarKey' | 'avatarUrl' | 'createdAt'
>;

// Lists the public fields, so a new internal field on UserEntity is never sent by accident.
export const toUserResponse = ({
    id,
    fullName,
    username,
    email,
    avatarKey,
    avatarUrl,
    createdAt,
}: UserEntity): UserResponse => ({
    id,
    fullName,
    username,
    email,
    avatarKey,
    avatarUrl,
    createdAt,
});
