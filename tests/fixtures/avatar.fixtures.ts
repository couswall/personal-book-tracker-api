import {AvatarKey} from '@/generated/prisma';
import {userObj} from './user.fixtures';

export const uploadedAvatarUrl =
    'https://res.cloudinary.com/test/image/upload/v2/book-tracker/test/users/1/avatar.webp';

export const userWithAvatarKey = {...userObj, avatarKey: AvatarKey.felix};

export const userWithUploadedAvatar = {...userObj, avatarUrl: uploadedAvatarUrl};
