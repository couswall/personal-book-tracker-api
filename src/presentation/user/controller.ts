import {Request, Response} from 'express';
import {ImageProcessor, ImageStorage} from '@config/interfaces';
import {SelectAvatarDto, UploadAvatarDto} from '@domain/dtos';
import {UserEntity} from '@domain/entities/user.entity';
import {CustomError} from '@domain/errors/custom.error';
import {UserRepository} from '@domain/repositories/user.repository';
import {GetMyProfile, RemoveAvatar, SelectAvatar, UploadAvatar} from '@domain/use-cases';
import {requireAuthUserId, sendBadRequest, toUserResponse} from '@presentation/helpers';

export class UserController {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly imageStorage: ImageStorage,
        private readonly imageProcessor: ImageProcessor
    ) {}

    private sendUser(res: Response, message: string, user: UserEntity): void {
        res.status(200).json({
            success: true,
            message,
            data: {user: toUserResponse(user)},
        });
    }

    public getMyProfile = (_req: Request, res: Response) => {
        const userId = requireAuthUserId(res);
        if (!userId) return;

        new GetMyProfile(this.userRepository)
            .execute(userId)
            .then((user) => this.sendUser(res, 'Profile fetched successfully', user))
            .catch((error) => CustomError.handleError(error, res));
    };

    public selectAvatar = (req: Request, res: Response) => {
        const userId = requireAuthUserId(res);
        if (!userId) return;

        const [errorMsg, dto] = SelectAvatarDto.create(req.body);
        if (errorMsg || !dto) {
            sendBadRequest(res, errorMsg);
            return;
        }

        new SelectAvatar(this.userRepository, this.imageStorage)
            .execute(dto, userId)
            .then((user) => this.sendUser(res, 'Avatar updated successfully', user))
            .catch((error) => CustomError.handleError(error, res));
    };

    public uploadAvatar = (req: Request, res: Response) => {
        const userId = requireAuthUserId(res);
        if (!userId) return;

        const [errorMsg, dto] = UploadAvatarDto.create({image: req.file?.buffer});
        if (errorMsg || !dto) {
            sendBadRequest(res, errorMsg);
            return;
        }

        new UploadAvatar(this.userRepository, this.imageProcessor, this.imageStorage)
            .execute(dto, userId)
            .then((user) => this.sendUser(res, 'Avatar uploaded successfully', user))
            .catch((error) => CustomError.handleError(error, res));
    };

    public removeAvatar = (_req: Request, res: Response) => {
        const userId = requireAuthUserId(res);
        if (!userId) return;

        new RemoveAvatar(this.userRepository, this.imageStorage)
            .execute(userId)
            .then((user) => this.sendUser(res, 'Avatar reset to default', user))
            .catch((error) => CustomError.handleError(error, res));
    };
}
