import {Request, Response} from 'express';
import {ApiBookIdDto, GetBookReviewsDto} from '@domain/dtos';
import {CustomError} from '@domain/errors/custom.error';
import {ReviewRepository} from '@domain/repositories/review.repository';
import {GetBookReviews, GetMyBookReview, GetReviewSummary} from '@domain/use-cases';
import {requireAuthUserId, sendBadRequest} from '@presentation/helpers';

export class BookReviewsController {
    constructor(private readonly repository: ReviewRepository) {}

    public getBookReviews = (req: Request, res: Response) => {
        const userId = requireAuthUserId(res);
        if (!userId) return;

        const [errorMsg, dto] = GetBookReviewsDto.create({
            apiBookId: req.params.apiBookId,
            page: req.query.page,
            limit: req.query.limit,
            rating: req.query.rating,
            sort: req.query.sort,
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

        const [errorMsg, dto] = ApiBookIdDto.create({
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

    public getReviewSummary = (req: Request, res: Response) => {
        const [errorMsg, dto] = ApiBookIdDto.create({
            apiBookId: req.params.apiBookId,
        });
        if (errorMsg || !dto) {
            sendBadRequest(res, errorMsg);
            return;
        }

        new GetReviewSummary(this.repository)
            .execute(dto)
            .then((summary) =>
                res.status(200).json({
                    success: true,
                    message: 'Review summary fetched successfully',
                    data: {summary},
                })
            )
            .catch((error) => CustomError.handleError(error, res));
    };
}
