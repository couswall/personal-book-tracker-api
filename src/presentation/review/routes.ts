import {Router} from 'express';
import {AxiosAdapter} from '@config/axios.adapter';
import {BookDatasourceImpl} from '@infrastructure/datasources/book/book.datasource.impl';
import {ReviewDatasourceImpl} from '@infrastructure/datasources/review/review.datasource.impl';
import {BookRepositoryImpl} from '@infrastructure/repositories/book.repository.impl';
import {ReviewRepositoryImpl} from '@infrastructure/repositories/review.repository.impl';
import {validateJWT} from '@presentation/middlewares/validate-jwt';
import {ReviewController} from '@presentation/review/controller';

export class ReviewRoutes {
    static get routes(): Router {
        const router = Router();
        const repository = new ReviewRepositoryImpl(new ReviewDatasourceImpl());
        const bookRepository = new BookRepositoryImpl(
            new BookDatasourceImpl(new AxiosAdapter())
        );
        const controller = new ReviewController(repository, bookRepository);

        router.get('/book/:apiBookId', [validateJWT], controller.getBookReviews);
        router.post('/', [validateJWT], controller.createReview);
        router.patch('/:id', [validateJWT], controller.updateReview);
        router.delete('/:id', [validateJWT], controller.deleteReview);
        router.post('/:id/like', [validateJWT], controller.likeReview);
        router.delete('/:id/like', [validateJWT], controller.unlikeReview);

        return router;
    }
}
