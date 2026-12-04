import {CustomError} from '@domain/errors/custom.error';
import {ERROR_MESSAGES, PRISMA_ERROR} from '@infrastructure/constants';
import {isPrismaError} from '@infrastructure/helpers/prisma.helpers';
import {prisma} from '@data/postgres';

export const mapReviewCommentError = (error: unknown): unknown => {
    if (isPrismaError(error, PRISMA_ERROR.FOREIGN_KEY_VIOLATION))
        return CustomError.notFound(ERROR_MESSAGES.REVIEW.NOT_FOUND);
    if (isPrismaError(error, PRISMA_ERROR.RECORD_NOT_FOUND))
        return CustomError.notFound(ERROR_MESSAGES.REVIEW_COMMENT.NOT_FOUND);
    return error;
};

export const assertReviewIsVisible = async (reviewId: number): Promise<void> => {
    const review = await prisma.review.findUnique({
        where: {id: reviewId, book: {deletedAt: null}},
        select: {id: true},
    });
    if (!review) throw CustomError.notFound(ERROR_MESSAGES.REVIEW.NOT_FOUND);
};
