import {AvatarKey} from '@/generated/prisma';
import {AVATAR_KEYS} from '@domain/constants/avatar.constants';
import {INVALID_OBJECT_ERROR} from '@domain/constants/bookshelfBook.constants';
import {parseOneOf} from '@domain/dtos/shared';
import {ISelectAvatarDto} from '@domain/interfaces/avatar.interfaces';

export class SelectAvatarDto {
    constructor(public readonly avatarKey: AvatarKey) {}

    static create(object?: ISelectAvatarDto): [string?, SelectAvatarDto?] {
        if (!object) return [INVALID_OBJECT_ERROR];

        const [error, avatarKey] = parseOneOf('avatarKey', object.avatarKey, AVATAR_KEYS);
        if (error || !avatarKey) return [error];

        return [undefined, new SelectAvatarDto(avatarKey)];
    }
}
