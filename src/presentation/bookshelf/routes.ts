import {Router} from 'express';
import {BookshelfDatasourceImpl} from '@infrastructure/datasources/bookshelf.datasource.impl';
import {UserDatasourceImpl} from '@infrastructure/datasources/user.datasource.impl';
import {BookshelfRepositoryImpl} from '@infrastructure/repositories/bookshelf.repository.impl';
import {UserRepositoryImpl} from '@infrastructure/repositories/user.repository.impl';
import {BookshelfController} from '@presentation/bookshelf/controller';
import {validateJWT} from '@presentation/middlewares/validate-jwt';

export class BookshelfRoutes {
    static get routes(): Router {
        const router = Router();
        const bookshelfDatasource = new BookshelfDatasourceImpl();
        const bookshelfRepository = new BookshelfRepositoryImpl(bookshelfDatasource);
        const userRepository = new UserRepositoryImpl(new UserDatasourceImpl());
        const bookshelfController = new BookshelfController(
            bookshelfRepository,
            userRepository
        );

        router.get('/me', [validateJWT], bookshelfController.getMyBookshelves);
        router.get(
            '/bookStatus/:apiBookId',
            [validateJWT],
            bookshelfController.getBookshelvesWithStatus
        );

        return router;
    }
}
