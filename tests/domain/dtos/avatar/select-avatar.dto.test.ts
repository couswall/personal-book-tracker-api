import {AVATAR_KEYS} from '@domain/constants/avatar.constants';
import {INVALID_OBJECT_ERROR} from '@domain/constants/bookshelfBook.constants';
import {SelectAvatarDto} from '@domain/dtos';
import {VALIDATION_MESSAGES} from '@domain/dtos/shared';

describe('SelectAvatarDto.create()', () => {
    test.each(AVATAR_KEYS)('should accept the key %p', (avatarKey) => {
        const [error, dto] = SelectAvatarDto.create({avatarKey});

        expect(error).toBeUndefined();
        expect(dto).toEqual(new SelectAvatarDto(avatarKey));
    });

    test('should reject a missing body', () => {
        expect(SelectAvatarDto.create(undefined)).toEqual([INVALID_OBJECT_ERROR]);
    });

    test.each([undefined, null, '', 'unknown', 'FELIX', 3, {key: 'felix'}])(
        'should reject the invalid key %p',
        (avatarKey) => {
            expect(SelectAvatarDto.create({avatarKey})).toEqual([
                VALIDATION_MESSAGES.oneOf('avatarKey', AVATAR_KEYS),
            ]);
        }
    );
});
