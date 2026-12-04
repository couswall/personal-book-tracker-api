import {Prisma} from '@/generated/prisma';
import {ReviewEntity} from '@domain/entities';
import {CustomError} from '@domain/errors/custom.error';
import {
    IReviewFromObject,
    IReviewListItem,
    IReviewListRow,
} from '@domain/interfaces/review.interfaces';
import {ERROR_MESSAGES} from '@infrastructure/constants';
import {isPrismaError} from '@infrastructure/helpers/prisma.helpers';
import {prisma} from '@data/postgres';

export const mapReviewNotFoundError = (error: unknown): unknown =>
    isPrismaError(error, 'P2025')
        ? CustomError.notFound(ERROR_MESSAGES.REVIEW.NOT_FOUND)
        : error;

export const recomputeBookRating = async (
    tx: Prisma.TransactionClient,
    bookId: number
): Promise<void> => {
    const {_avg, _count} = await tx.review.aggregate({
        where: {bookId},
        _avg: {rating: true},
        _count: {_all: true},
    });

    await tx.book.update({
        where: {id: bookId},
        data: {averageRating: _avg.rating ?? 0, reviewCount: _count._all},
    });
};

export const writeReviewAndRecomputeRating = (
    write: (tx: Prisma.TransactionClient) => Promise<IReviewFromObject>
): Promise<ReviewEntity> =>
    prisma.$transaction(async (tx) => {
        const review = await write(tx);
        await recomputeBookRating(tx, review.bookId);
        return ReviewEntity.fromObject(review);
    });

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
