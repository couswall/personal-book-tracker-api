import {Prisma} from '@/generated/prisma';
import {REVIEW_STAR_LEVELS} from '@domain/constants/review.constants';
import {CustomError} from '@domain/errors/custom.error';
import {
    IRatingCountRow,
    IReviewFromObject,
    IReviewLikeStatus,
    IReviewListItem,
    IReviewListRow,
    IReviewSummary,
    ReviewSort,
} from '@domain/interfaces/review.interfaces';
import {ERROR_MESSAGES, PRISMA_ERROR} from '@infrastructure/constants';
import {isPrismaError} from '@infrastructure/helpers/prisma.helpers';
import {prisma} from '@data/postgres';

export const mapReviewNotFoundError = (error: unknown): unknown =>
    isPrismaError(error, PRISMA_ERROR.RECORD_NOT_FOUND)
        ? CustomError.notFound(ERROR_MESSAGES.REVIEW.NOT_FOUND)
        : error;

export const roundToOneDecimal = (value: number): number => Math.round(value * 10) / 10;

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
        data: {
            averageRating: roundToOneDecimal(_avg.rating ?? 0),
            reviewCount: _count._all,
        },
    });
};

export const reviewListInclude = (userId: number) =>
    ({
        user: {select: {id: true, username: true}},
        _count: {select: {likes: true, comments: true}},
        likes: {where: {userId}, select: {id: true}},
    }) satisfies Prisma.ReviewInclude;

export const REVIEW_ORDER_BY: Record<
    ReviewSort,
    Prisma.ReviewOrderByWithRelationInput[]
> = {
    newest: [{createdAt: 'desc'}, {id: 'desc'}],
    oldest: [{createdAt: 'asc'}, {id: 'asc'}],
    most_liked: [{likes: {_count: 'desc'}}, {createdAt: 'desc'}, {id: 'desc'}],
};

export const bookReviewsWhere = (apiBookId: string): Prisma.ReviewWhereInput => ({
    book: {apiBookId, deletedAt: null},
});

export const ratingBucketWhere = (rating: number | null): Prisma.ReviewWhereInput =>
    rating === null ? {} : {rating: {gte: rating, lt: rating + 1}};

export const toReviewSummary = (rows: IRatingCountRow[]): IReviewSummary => {
    const countByStars = new Map<number, number>();
    let total = 0;
    let ratingSum = 0;

    for (const {rating, _count} of rows) {
        const stars = Math.floor(rating);
        countByStars.set(stars, (countByStars.get(stars) ?? 0) + _count._all);
        total += _count._all;
        ratingSum += rating * _count._all;
    }

    return {
        total,
        averageRating: total === 0 ? 0 : roundToOneDecimal(ratingSum / total),
        breakdown: REVIEW_STAR_LEVELS.map((stars) => ({
            stars,
            count: countByStars.get(stars) ?? 0,
        })),
    };
};

export const writeReviewAndRecomputeRating = <T extends IReviewFromObject>(
    write: (tx: Prisma.TransactionClient) => Promise<T>
): Promise<T> =>
    prisma.$transaction(async (tx) => {
        const review = await write(tx);
        await recomputeBookRating(tx, review.bookId);
        return review;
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

export const toLikeStatus = async (
    client: Prisma.TransactionClient,
    reviewId: number,
    likedByMe: boolean
): Promise<IReviewLikeStatus> => {
    const review = await client.review.findUnique({
        where: {id: reviewId, book: {deletedAt: null}},
        select: {_count: {select: {likes: true}}},
    });
    if (!review) throw CustomError.notFound(ERROR_MESSAGES.REVIEW.NOT_FOUND);

    return {likeCount: review._count.likes, likedByMe};
};

export const writeLikeAndGetStatus = (
    reviewId: number,
    likedByMe: boolean,
    write: (tx: Prisma.TransactionClient) => Promise<unknown>
): Promise<IReviewLikeStatus> =>
    prisma.$transaction(async (tx) => {
        await write(tx);
        return toLikeStatus(tx, reviewId, likedByMe);
    });
