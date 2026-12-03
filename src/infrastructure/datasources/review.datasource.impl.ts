import {Prisma} from '@/generated/prisma';
import {ReviewDatasource} from '@domain/datasources/review.datasource';
import {ReviewEntity} from '@domain/entities';
import {CustomError} from '@domain/errors/custom.error';
import {
    ICreateReviewData,
    IReviewKey,
    IUpdateReviewData,
} from '@domain/interfaces/review.interfaces';
import {ERROR_MESSAGES} from '@infrastructure/constants';
import {isPrismaError} from '@infrastructure/helpers/prisma.helpers';
import {prisma} from '@data/postgres';

const {ALREADY_EXISTS, NOT_FOUND} = ERROR_MESSAGES.REVIEW;

/** P2025 = "no row matched the where": the review doesn't exist or isn't the user's. */
const toNotFound = (error: unknown): unknown =>
    isPrismaError(error, 'P2025') ? CustomError.notFound(NOT_FOUND) : error;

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
