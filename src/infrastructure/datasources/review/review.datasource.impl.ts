import {ReviewDatasource} from '@domain/datasources/review.datasource';
import {ReviewEntity} from '@domain/entities';
import {CustomError} from '@domain/errors/custom.error';
import {IPaginatedResult} from '@domain/interfaces/pagination.interfaces';
import {
    ICreateReviewData,
    IGetBookReviewsQuery,
    IReviewKey,
    IReviewListItem,
    IUpdateReviewData,
} from '@domain/interfaces/review.interfaces';
import {ERROR_MESSAGES} from '@infrastructure/constants';
import {
    mapReviewNotFoundError,
    toReviewListItem,
    writeReviewAndRecomputeRating,
} from '@infrastructure/datasources/review/review.helpers';
import {isPrismaError} from '@infrastructure/helpers/prisma.helpers';
import {prisma} from '@data/postgres';

export class ReviewDatasourceImpl implements ReviewDatasource {
    async create(data: ICreateReviewData): Promise<ReviewEntity> {
        try {
            return await writeReviewAndRecomputeRating((tx) => tx.review.create({data}));
        } catch (error) {
            if (isPrismaError(error, 'P2002'))
                throw CustomError.badRequest(ERROR_MESSAGES.REVIEW.ALREADY_EXISTS);
            throw error;
        }
    }

    async update({id, userId, rating, review}: IUpdateReviewData): Promise<ReviewEntity> {
        try {
            return await writeReviewAndRecomputeRating((tx) =>
                tx.review.update({where: {id, userId}, data: {rating, review}})
            );
        } catch (error) {
            throw mapReviewNotFoundError(error);
        }
    }

    async delete({id, userId}: IReviewKey): Promise<ReviewEntity> {
        try {
            return await writeReviewAndRecomputeRating((tx) =>
                tx.review.delete({where: {id, userId}})
            );
        } catch (error) {
            throw mapReviewNotFoundError(error);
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
}
