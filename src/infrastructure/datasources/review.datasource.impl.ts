import {Prisma} from '@/generated/prisma';
import {ReviewDatasource} from '@domain/datasources/review.datasource';
import {ReviewEntity} from '@domain/entities';
import {CustomError} from '@domain/errors/custom.error';
import {IPaginatedResult} from '@domain/interfaces/pagination.interfaces';
import {
    ICreateReviewData,
    IGetBookReviewsQuery,
    IReviewFromObject,
    IReviewKey,
    IReviewListItem,
    IUpdateReviewData,
} from '@domain/interfaces/review.interfaces';
import {ERROR_MESSAGES} from '@infrastructure/constants';
import {isPrismaError} from '@infrastructure/helpers/prisma.helpers';
import {prisma} from '@data/postgres';

const {ALREADY_EXISTS, NOT_FOUND} = ERROR_MESSAGES.REVIEW;

/** P2025 = "no row matched the where": the review doesn't exist or isn't the user's. */
const toNotFound = (error: unknown): unknown =>
    isPrismaError(error, 'P2025') ? CustomError.notFound(NOT_FOUND) : error;

interface IReviewListRow extends IReviewFromObject {
    user: {id: number; username: string};
    _count: {likes: number; comments: number};
    likes: {id: number}[];
}

const toReviewListItem = ({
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

export class ReviewDatasourceImpl implements ReviewDatasource {
    async create(data: ICreateReviewData): Promise<ReviewEntity> {
        try {
            return await prisma.$transaction(async (tx) => {
                const review = await tx.review.create({data});
                await this.recomputeBookRating(tx, review.bookId);
                return ReviewEntity.fromObject(review);
            });
        } catch (error) {
            if (isPrismaError(error, 'P2002'))
                throw CustomError.badRequest(ALREADY_EXISTS);
            throw error;
        }
    }

    async update({id, userId, rating, review}: IUpdateReviewData): Promise<ReviewEntity> {
        try {
            return await prisma.$transaction(async (tx) => {
                const updated = await tx.review.update({
                    where: {id, userId},
                    data: {rating, review},
                });
                await this.recomputeBookRating(tx, updated.bookId);
                return ReviewEntity.fromObject(updated);
            });
        } catch (error) {
            throw toNotFound(error);
        }
    }

    async delete({id, userId}: IReviewKey): Promise<ReviewEntity> {
        try {
            return await prisma.$transaction(async (tx) => {
                const deleted = await tx.review.delete({where: {id, userId}});
                await this.recomputeBookRating(tx, deleted.bookId);
                return ReviewEntity.fromObject(deleted);
            });
        } catch (error) {
            throw toNotFound(error);
        }
    }

    async getByBook({
        apiBookId,
        userId,
        page,
        limit,
    }: IGetBookReviewsQuery): Promise<IPaginatedResult<IReviewListItem>> {
        const where = {book: {apiBookId, deletedAt: null}};

        const [rows, total] = await Promise.all([
            prisma.review.findMany({
                where,
                orderBy: [{createdAt: 'desc'}, {id: 'desc'}],
                skip: (page - 1) * limit,
                take: limit,
                include: {
                    user: {select: {id: true, username: true}},
                    _count: {select: {likes: true, comments: true}},
                    likes: {where: {userId}, select: {id: true}},
                },
            }),
            prisma.review.count({where}),
        ]);

        return {page, limit, total, items: rows.map(toReviewListItem)};
    }

    /**
     * Recalculates the book's average and count from all its reviews.
     * Safer than +1/-1, because the stored numbers can never drift.
     */
    private async recomputeBookRating(
        tx: Prisma.TransactionClient,
        bookId: number
    ): Promise<void> {
        const {_avg, _count} = await tx.review.aggregate({
            where: {bookId},
            _avg: {rating: true},
            _count: {_all: true},
        });

        await tx.book.update({
            where: {id: bookId},
            data: {averageRating: _avg.rating ?? 0, reviewCount: _count._all},
        });
    }
}
