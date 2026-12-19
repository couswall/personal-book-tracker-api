import {AvatarKey} from '@/generated/prisma';

export interface ISelectAvatarDto {
    avatarKey?: unknown;
}

export interface IUploadAvatarDto {
    image?: unknown;
}

// At most one is set; when both are null the frontend shows its default avatar.
export interface UserAvatar {
    avatarKey: AvatarKey | null;
    avatarUrl: string | null;
}
