import {AvatarKey} from '@/generated/prisma';

// The images live in the frontend, which maps each key to a file. Keep both lists in sync.
export const AVATAR_KEYS: readonly AvatarKey[] = Object.values(AvatarKey);

export const AVATAR_UPLOAD = {
    FIELD_NAME: 'avatar',
    MAX_FILE_SIZE_BYTES: 2 * 1024 * 1024,
    MAX_INPUT_PIXELS: 4096 * 4096,
    OUTPUT_SIZE: 512,
    OUTPUT_QUALITY: 80,
    ALLOWED_FORMATS: ['jpeg', 'png', 'webp'],
    RATE_LIMIT_WINDOW_MS: 15 * 60 * 1000,
    RATE_LIMIT_MAX: 10,
};

export const AVATAR_STORAGE = {
    ROOT_FOLDER: 'book-tracker',
    STORED_FORMAT: 'webp',
    userAvatarPath: (userId: number): string => `users/${userId}/avatar`,
};

export const AVATAR_ERRORS = {
    FILE_REQUIRED: 'avatar file is required',
    FILE_TOO_LARGE: 'avatar must be 2 MB or smaller',
    UNEXPECTED_FILE: 'Send a single image in the "avatar" field',
    INVALID_UPLOAD: 'Invalid upload request',
    INVALID_IMAGE: 'avatar must be a JPEG, PNG or WebP image',
    IMAGE_TOO_LARGE: 'avatar dimensions are too large',
    STORAGE_FAILED: 'Could not store the image, please try again later',
    TOO_MANY_UPLOADS: 'Too many uploads, please try again later',
};
