import {Request, Response} from 'express';
import {
    CreateReviewDto,
    GetBookReviewsDto,
    GetMyBookReviewDto,
    ReviewIdDto,
    UpdateReviewDto,
} from '@domain/dtos';
import {CustomError} from '@domain/errors/custom.error';
import {BookRepository} from '@domain/repositories/book.repository';
import {ReviewRepository} from '@domain/repositories/review.repository';
import {
    CreateReview,
    DeleteReview,
    GetBookReviews,
    GetMyBookReview,
    LikeReview,
    UnlikeReview,
    UpdateReview,
} from '@domain/use-cases';
import {requireAuthUserId, sendBadRequest} from '@presentation/helpers';

export class ReviewController {
    constructor(
        private readonly repository: ReviewRepository,
        private readonly bookRepository: BookRepository
    ) {}

    public createReview = (req: Request, res: Response) => {
        const userId = requireAuthUserId(res);
        if (!userId) return;

        const [errorMsg, dto] = CreateReviewDto.create(req.body);
        if (errorMsg || !dto) {
            sendBadRequest(res, errorMsg);
            return;
        }

        new CreateReview(this.repository, this.bookRepository)
            .execute(dto, userId)
            .then((review) =>
                res.status(201).json({
                    success: true,
                    message: 'Review created successfully',
                    data: {review},
                })
            )
            .catch((error) => CustomError.handleError(error, res));
    };

    public getBookReviews = (req: Request, res: Response) => {
        const userId = requireAuthUserId(res);
        if (!userId) return;

        const [errorMsg, dto] = GetBookReviewsDto.create({
            apiBookId: req.params.apiBookId,
            page: req.query.page,
            limit: req.query.limit,
        });
        if (errorMsg || !dto) {
            sendBadRequest(res, errorMsg);
            return;
        }

        new GetBookReviews(this.repository)
            .execute(dto, userId)
            .then((reviews) =>
                res.status(200).json({
                    success: true,
                    message: 'Reviews fetched successfully',
                    data: {reviews},
                })
            )
            .catch((error) => CustomError.handleError(error, res));
    };

    public getMyBookReview = (req: Request, res: Response) => {
        const userId = requireAuthUserId(res);
        if (!userId) return;

        const [errorMsg, dto] = GetMyBookReviewDto.create({
            apiBookId: req.params.apiBookId,
        });
        if (errorMsg || !dto) {
            sendBadRequest(res, errorMsg);
            return;
        }

        new GetMyBookReview(this.repository)
            .execute(dto, userId)
            .then((review) =>
                res.status(200).json({
                    success: true,
                    message: 'Review fetched successfully',
                    data: {review},
                })
            )
            .catch((error) => CustomError.handleError(error, res));
    };

    public updateReview = (req: Request, res: Response) => {
        const userId = requireAuthUserId(res);
        if (!userId) return;

        // `id` goes last so a body field called "id" can't replace the URL id.
        const [errorMsg, dto] = UpdateReviewDto.create({
            ...req.body,
            id: req.params.id,
        });
        if (errorMsg || !dto) {
            sendBadRequest(res, errorMsg);
            return;
        }

        new UpdateReview(this.repository)
            .execute(dto, userId)
            .then((review) =>
                res.status(200).json({
                    success: true,
                    message: 'Review updated successfully',
                    data: {review},
                })
            )
            .catch((error) => CustomError.handleError(error, res));
    };

    public deleteReview = (req: Request, res: Response) => {
        const userId = requireAuthUserId(res);
        if (!userId) return;

        const [errorMsg, dto] = ReviewIdDto.create({id: req.params.id});
        if (errorMsg || !dto) {
            sendBadRequest(res, errorMsg);
            return;
        }

        new DeleteReview(this.repository)
            .execute(dto, userId)
            .then((review) =>
                res.status(200).json({
                    success: true,
                    message: 'Review deleted successfully',
                    data: {review},
                })
            )
            .catch((error) => CustomError.handleError(error, res));
    };

    public likeReview = (req: Request, res: Response) => {
        const userId = requireAuthUserId(res);
        if (!userId) return;

        const [errorMsg, dto] = ReviewIdDto.create({id: req.params.id});
        if (errorMsg || !dto) {
            sendBadRequest(res, errorMsg);
            return;
        }

        new LikeReview(this.repository)
            .execute(dto, userId)
            .then((like) =>
                res.status(200).json({
                    success: true,
                    message: 'Review liked successfully',
                    data: {like},
                })
            )
            .catch((error) => CustomError.handleError(error, res));
    };

    public unlikeReview = (req: Request, res: Response) => {
        const userId = requireAuthUserId(res);
        if (!userId) return;

        const [errorMsg, dto] = ReviewIdDto.create({id: req.params.id});
        if (errorMsg || !dto) {
            sendBadRequest(res, errorMsg);
            return;
        }

        new UnlikeReview(this.repository)
            .execute(dto, userId)
            .then((like) =>
                res.status(200).json({
                    success: true,
                    message: 'Review unliked successfully',
                    data: {like},
                })
            )
            .catch((error) => CustomError.handleError(error, res));
    };
}
