import {Router} from 'express';
import {CloudinaryAdapter} from '@config/cloudinary.adapter';
import {SharpAdapter} from '@config/sharp.adapter';
import {UserDatasourceImpl} from '@infrastructure/datasources/user.datasource.impl';
import {UserRepositoryImpl} from '@infrastructure/repositories/user.repository.impl';
import {createAvatarUploadLimiter} from '@presentation/middlewares/rate-limit';
import {uploadAvatar} from '@presentation/middlewares/upload-avatar';
import {validateJWT} from '@presentation/middlewares/validate-jwt';
import {UserController} from '@presentation/user/controller';

export class UserRoutes {
    static get routes(): Router {
        const router = Router();
        const controller = new UserController(
            new UserRepositoryImpl(new UserDatasourceImpl()),
            new CloudinaryAdapter(),
            new SharpAdapter()
        );

        router.get('/me', [validateJWT], controller.getMyProfile);
        router.put('/me/avatar', [validateJWT], controller.selectAvatar);
        router.post(
            '/me/avatar/upload',
            [validateJWT, createAvatarUploadLimiter(), uploadAvatar],
            controller.uploadAvatar
        );
        router.delete('/me/avatar', [validateJWT], controller.removeAvatar);

        return router;
    }
}
