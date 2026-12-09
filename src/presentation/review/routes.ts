import {Router} from 'express';
import {AxiosAdapter} from '@config/axios.adapter';
import {BookDatasourceImpl} from '@infrastructure/datasources/book/book.datasource.impl';
import {ReviewDatasourceImpl} from '@infrastructure/datasources/review/review.datasource.impl';
import {ReviewCommentDatasourceImpl} from '@infrastructure/datasources/reviewComment/reviewComment.datasource.impl';
import {BookRepositoryImpl} from '@infrastructure/repositories/book.repository.impl';
import {ReviewRepositoryImpl} from '@infrastructure/repositories/review.repository.impl';
import {ReviewCommentRepositoryImpl} from '@infrastructure/repositories/reviewComment.repository.impl';
import {validateJWT} from '@presentation/middlewares/validate-jwt';
import {BookReviewsController} from '@presentation/review/bookReviews.controller';
import {ReviewCommentController} from '@presentation/review/comment.controller';
import {ReviewController} from '@presentation/review/controller';

export class ReviewRoutes {
    static get routes(): Router {
        const router = Router();
        const repository = new ReviewRepositoryImpl(new ReviewDatasourceImpl());
        const bookRepository = new BookRepositoryImpl(
            new BookDatasourceImpl(new AxiosAdapter())
        );
        const controller = new ReviewController(repository, bookRepository);
        const bookReviewsController = new BookReviewsController(repository);
        const commentController = new ReviewCommentController(
            new ReviewCommentRepositoryImpl(new ReviewCommentDatasourceImpl())
        );

        router.get(
            '/book/:apiBookId',
            [validateJWT],
            bookReviewsController.getBookReviews
        );
        router.get(
            '/book/:apiBookId/mine',
            [validateJWT],
            bookReviewsController.getMyBookReview
        );
        router.get(
            '/book/:apiBookId/summary',
            [validateJWT],
            bookReviewsController.getReviewSummary
        );
        router.post('/', [validateJWT], controller.createReview);
        router.patch('/:id', [validateJWT], controller.updateReview);
        router.delete('/:id', [validateJWT], controller.deleteReview);
        router.post('/:id/like', [validateJWT], controller.likeReview);
        router.delete('/:id/like', [validateJWT], controller.unlikeReview);

        router.get('/:id/comments', [validateJWT], commentController.getComments);
        router.post('/:id/comments', [validateJWT], commentController.createComment);
        router.patch(
            '/:id/comments/:commentId',
            [validateJWT],
            commentController.updateComment
        );
        router.delete(
            '/:id/comments/:commentId',
            [validateJWT],
            commentController.deleteComment
        );

        return router;
    }
}
