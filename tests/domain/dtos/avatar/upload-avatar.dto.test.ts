import {AVATAR_ERRORS} from '@domain/constants/avatar.constants';
import {UploadAvatarDto} from '@domain/dtos';

describe('UploadAvatarDto.create()', () => {
    test('should create the dto from a non-empty buffer', () => {
        const image = Buffer.from('image-bytes');

        const [error, dto] = UploadAvatarDto.create({image});

        expect(error).toBeUndefined();
        expect(dto?.image).toBe(image);
    });

    test.each([undefined, {}, {image: 'not-a-buffer'}, {image: Buffer.alloc(0)}])(
        'should reject %p',
        (object) => {
            expect(UploadAvatarDto.create(object)).toEqual([AVATAR_ERRORS.FILE_REQUIRED]);
        }
    );
});
