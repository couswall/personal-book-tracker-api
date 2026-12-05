import {Request, Response} from 'express';
import {
    CreateReviewCommentDto,
    GetReviewCommentsDto,
    ReviewCommentIdDto,
    UpdateReviewCommentDto,
} from '@domain/dtos';
import {CustomError} from '@domain/errors/custom.error';
import {ReviewCommentRepository} from '@domain/repositories/reviewComment.repository';
import {
    CreateReviewComment,
    DeleteReviewComment,
    GetReviewComments,
    UpdateReviewComment,
} from '@domain/use-cases';
import {requireAuthUserId, sendBadRequest} from '@presentation/helpers';

export class ReviewCommentController {
    constructor(private readonly repository: ReviewCommentRepository) {}

    public getComments = (req: Request, res: Response) => {
        const userId = requireAuthUserId(res);
        if (!userId) return;

        const [errorMsg, dto] = GetReviewCommentsDto.create({
            reviewId: req.params.id,
            page: req.query.page,
            limit: req.query.limit,
        });
        if (errorMsg || !dto) {
            sendBadRequest(res, errorMsg);
            return;
        }

        new GetReviewComments(this.repository)
            .execute(dto)
            .then((comments) =>
                res.status(200).json({
                    success: true,
                    message: 'Comments fetched successfully',
                    data: {comments},
                })
            )
            .catch((error) => CustomError.handleError(error, res));
    };

    public createComment = (req: Request, res: Response) => {
        const userId = requireAuthUserId(res);
        if (!userId) return;

        const [errorMsg, dto] = CreateReviewCommentDto.create({
            ...req.body,
            reviewId: req.params.id,
        });
        if (errorMsg || !dto) {
            sendBadRequest(res, errorMsg);
            return;
        }

        new CreateReviewComment(this.repository)
            .execute(dto, userId)
            .then((comment) =>
                res.status(201).json({
                    success: true,
                    message: 'Comment created successfully',
                    data: {comment},
                })
            )
            .catch((error) => CustomError.handleError(error, res));
    };

    public updateComment = (req: Request, res: Response) => {
        const userId = requireAuthUserId(res);
        if (!userId) return;

        const [errorMsg, dto] = UpdateReviewCommentDto.create({
            ...req.body,
            reviewId: req.params.id,
            commentId: req.params.commentId,
        });
        if (errorMsg || !dto) {
            sendBadRequest(res, errorMsg);
            return;
        }

        new UpdateReviewComment(this.repository)
            .execute(dto, userId)
            .then((comment) =>
                res.status(200).json({
                    success: true,
                    message: 'Comment updated successfully',
                    data: {comment},
                })
            )
            .catch((error) => CustomError.handleError(error, res));
    };

    public deleteComment = (req: Request, res: Response) => {
        const userId = requireAuthUserId(res);
        if (!userId) return;

        const [errorMsg, dto] = ReviewCommentIdDto.create({
            reviewId: req.params.id,
            commentId: req.params.commentId,
        });
        if (errorMsg || !dto) {
            sendBadRequest(res, errorMsg);
            return;
        }

        new DeleteReviewComment(this.repository)
            .execute(dto, userId)
            .then((comment) =>
                res.status(200).json({
                    success: true,
                    message: 'Comment deleted successfully',
                    data: {comment},
                })
            )
            .catch((error) => CustomError.handleError(error, res));
    };
}
