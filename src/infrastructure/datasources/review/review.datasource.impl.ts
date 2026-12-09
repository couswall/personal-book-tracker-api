import {ReviewDatasource} from '@domain/datasources/review.datasource';
import {ReviewEntity} from '@domain/entities';
import {CustomError} from '@domain/errors/custom.error';
import {IPaginatedResult} from '@domain/interfaces/pagination.interfaces';
import {
    IBookReviewKey,
    ICreateReviewData,
    IGetBookReviewsQuery,
    IReviewKey,
    IReviewLikeStatus,
    IReviewListItem,
    IReviewSummary,
    IUpdateReviewData,
} from '@domain/interfaces/review.interfaces';
import {ERROR_MESSAGES, PRISMA_ERROR} from '@infrastructure/constants';
import {
    bookReviewsWhere,
    mapReviewNotFoundError,
    ratingBucketWhere,
    REVIEW_ORDER_BY,
    reviewListInclude,
    toLikeStatus,
    toReviewListItem,
    toReviewSummary,
    writeLikeAndGetStatus,
    writeReviewAndRecomputeRating,
} from '@infrastructure/datasources/review/review.helpers';
import {isPrismaError} from '@infrastructure/helpers/prisma.helpers';
import {prisma} from '@data/postgres';

export class ReviewDatasourceImpl implements ReviewDatasource {
    async create(data: ICreateReviewData): Promise<IReviewListItem> {
        try {
            const review = await writeReviewAndRecomputeRating((tx) =>
                tx.review.create({data, include: reviewListInclude(data.userId)})
            );
            return toReviewListItem(review);
        } catch (error) {
            if (isPrismaError(error, PRISMA_ERROR.UNIQUE_VIOLATION))
                throw CustomError.badRequest(ERROR_MESSAGES.REVIEW.ALREADY_EXISTS);
            throw error;
        }
    }

    async update({
        id,
        userId,
        rating,
        review,
    }: IUpdateReviewData): Promise<IReviewListItem> {
        try {
            const updated = await writeReviewAndRecomputeRating((tx) =>
                tx.review.update({
                    where: {id, userId},
                    data: {rating, review},
                    include: reviewListInclude(userId),
                })
            );
            return toReviewListItem(updated);
        } catch (error) {
            throw mapReviewNotFoundError(error);
        }
    }

    async delete({id, userId}: IReviewKey): Promise<ReviewEntity> {
        try {
            const review = await writeReviewAndRecomputeRating((tx) =>
                tx.review.delete({where: {id, userId}})
            );
            return ReviewEntity.fromObject(review);
        } catch (error) {
            throw mapReviewNotFoundError(error);
        }
    }

    async getByBook({
        apiBookId,
        userId,
        page,
        limit,
        rating,
        sort,
    }: IGetBookReviewsQuery): Promise<IPaginatedResult<IReviewListItem>> {
        const where = {...bookReviewsWhere(apiBookId), ...ratingBucketWhere(rating)};

        const [rows, total] = await Promise.all([
            prisma.review.findMany({
                where,
                orderBy: REVIEW_ORDER_BY[sort],
                skip: (page - 1) * limit,
                take: limit,
                include: reviewListInclude(userId),
            }),
            prisma.review.count({where}),
        ]);

        return {page, limit, total, items: rows.map(toReviewListItem)};
    }

    async getMineByBook({
        apiBookId,
        userId,
    }: IBookReviewKey): Promise<IReviewListItem | null> {
        const row = await prisma.review.findFirst({
            where: {userId, ...bookReviewsWhere(apiBookId)},
            include: reviewListInclude(userId),
        });
        return row ? toReviewListItem(row) : null;
    }

    async getSummary(apiBookId: string): Promise<IReviewSummary> {
        const rows = await prisma.review.groupBy({
            by: ['rating'],
            where: bookReviewsWhere(apiBookId),
            _count: {_all: true},
        });
        return toReviewSummary(rows);
    }

    async like({id, userId}: IReviewKey): Promise<IReviewLikeStatus> {
        try {
            return await writeLikeAndGetStatus(id, true, (tx) =>
                tx.reviewLike.upsert({
                    where: {reviewId_userId: {reviewId: id, userId}},
                    create: {reviewId: id, userId},
                    update: {},
                })
            );
        } catch (error) {
            if (isPrismaError(error, PRISMA_ERROR.UNIQUE_VIOLATION))
                return toLikeStatus(prisma, id, true);
            if (isPrismaError(error, PRISMA_ERROR.FOREIGN_KEY_VIOLATION))
                throw CustomError.notFound(ERROR_MESSAGES.REVIEW.NOT_FOUND);
            throw error;
        }
    }

    async unlike({id, userId}: IReviewKey): Promise<IReviewLikeStatus> {
        return writeLikeAndGetStatus(id, false, (tx) =>
            tx.reviewLike.deleteMany({where: {reviewId: id, userId}})
        );
    }
}
