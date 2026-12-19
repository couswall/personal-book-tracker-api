import {ImageStorage} from '@config/interfaces';
import {logger} from '@config/logger';
import {AVATAR_STORAGE} from '@domain/constants/avatar.constants';

// Best effort: the user's avatar is already saved, so a storage failure is only logged.
export const removeUploadedAvatar = async (
    storage: ImageStorage,
    userId: number
): Promise<void> => {
    try {
        await storage.delete(AVATAR_STORAGE.userAvatarPath(userId));
    } catch (error) {
        logger.error('Failed to delete uploaded avatar', {err: error, userId});
    }
};
