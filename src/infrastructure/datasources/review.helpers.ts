import {CustomError} from '@domain/errors/custom.error';
import {IReviewListItem, IReviewListRow} from '@domain/interfaces/review.interfaces';
import {ERROR_MESSAGES} from '@infrastructure/constants';
import {isPrismaError} from '@infrastructure/helpers/prisma.helpers';

export const toNotFound = (error: unknown): unknown =>
    isPrismaError(error, 'P2025')
        ? CustomError.notFound(ERROR_MESSAGES.REVIEW.NOT_FOUND)
        : error;

export const toReviewListItem = ({
    bookId: _bookId,
    userId: _userId,
    _count,
    likes,
    ...review
}: IReviewListRow): IReviewListItem => ({
    ...review,
    likeCount: _count.likes,
    commentCount: _count.comments,
    likedByMe: likes.length > 0,
});
