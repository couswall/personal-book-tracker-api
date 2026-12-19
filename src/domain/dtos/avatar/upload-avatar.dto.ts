import {AVATAR_ERRORS} from '@domain/constants/avatar.constants';
import {IUploadAvatarDto} from '@domain/interfaces/avatar.interfaces';

export class UploadAvatarDto {
    constructor(public readonly image: Buffer) {}

    static create(object?: IUploadAvatarDto): [string?, UploadAvatarDto?] {
        const image = object?.image;
        if (!Buffer.isBuffer(image) || image.length === 0)
            return [AVATAR_ERRORS.FILE_REQUIRED];

        return [undefined, new UploadAvatarDto(image)];
    }
}
