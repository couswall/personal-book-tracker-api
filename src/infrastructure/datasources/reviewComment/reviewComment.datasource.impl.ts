import {ReviewCommentDatasource} from '@domain/datasources/reviewComment.datasource';
import {ReviewCommentEntity} from '@domain/entities';
import {IPaginatedResult} from '@domain/interfaces/pagination.interfaces';
import {
    ICreateReviewCommentData,
    IGetReviewCommentsQuery,
    IReviewCommentKey,
    IReviewCommentListItem,
    IUpdateReviewCommentData,
} from '@domain/interfaces/reviewComment.interfaces';
import {
    assertReviewIsVisible,
    mapReviewCommentError,
} from '@infrastructure/datasources/reviewComment/reviewComment.helpers';
import {prisma} from '@data/postgres';

export class ReviewCommentDatasourceImpl implements ReviewCommentDatasource {
    async create(data: ICreateReviewCommentData): Promise<ReviewCommentEntity> {
        try {
            await assertReviewIsVisible(data.reviewId);
            const comment = await prisma.reviewComment.create({data});
            return ReviewCommentEntity.fromObject(comment);
        } catch (error) {
            throw mapReviewCommentError(error);
        }
    }

    async update({
        id,
        reviewId,
        userId,
        content,
    }: IUpdateReviewCommentData): Promise<ReviewCommentEntity> {
        try {
            const comment = await prisma.reviewComment.update({
                where: {id, reviewId, userId, review: {book: {deletedAt: null}}},
                data: {content},
            });
            return ReviewCommentEntity.fromObject(comment);
        } catch (error) {
            throw mapReviewCommentError(error);
        }
    }

    async delete({
        id,
        reviewId,
        userId,
    }: IReviewCommentKey): Promise<ReviewCommentEntity> {
        try {
            const comment = await prisma.reviewComment.delete({
                where: {id, reviewId, userId, review: {book: {deletedAt: null}}},
            });
            return ReviewCommentEntity.fromObject(comment);
        } catch (error) {
            throw mapReviewCommentError(error);
        }
    }

    async getByReview({
        reviewId,
        page,
        limit,
    }: IGetReviewCommentsQuery): Promise<IPaginatedResult<IReviewCommentListItem>> {
        await assertReviewIsVisible(reviewId);
        const where = {reviewId};

        const [items, total] = await Promise.all([
            prisma.reviewComment.findMany({
                where,
                orderBy: [{createdAt: 'asc'}, {id: 'asc'}],
                skip: (page - 1) * limit,
                take: limit,
                select: {
                    id: true,
                    content: true,
                    createdAt: true,
                    updatedAt: true,
                    user: {select: {id: true, username: true}},
                },
            }),
            prisma.reviewComment.count({where}),
        ]);

        return {page, limit, total, items};
    }
}
