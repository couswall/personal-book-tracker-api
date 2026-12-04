import {prisma, prismaError} from '@tests/setup';
import {ReviewCommentEntity} from '@domain/entities';
import {CustomError} from '@domain/errors/custom.error';
import {ERROR_MESSAGES} from '@infrastructure/constants';
import {ReviewCommentDatasourceImpl} from '@infrastructure/datasources/reviewComment/reviewComment.datasource.impl';
import {
    createReviewCommentData,
    getReviewCommentsQuery,
    reviewCommentKey,
    reviewCommentListItem,
    reviewCommentObject,
    updateReviewCommentData,
} from '@tests/fixtures';

describe('reviewComment.datasource.impl tests', () => {
    const datasource = new ReviewCommentDatasourceImpl();
    const reviewNotFound = CustomError.notFound(ERROR_MESSAGES.REVIEW.NOT_FOUND);
    const commentNotFound = CustomError.notFound(ERROR_MESSAGES.REVIEW_COMMENT.NOT_FOUND);
    const ownedComment = {
        where: {...reviewCommentKey, review: {book: {deletedAt: null}}},
    };
    const visibleReviewQuery = {
        where: {id: reviewCommentKey.reviewId, book: {deletedAt: null}},
        select: {id: true},
    };

    beforeEach(() => {
        jest.clearAllMocks();
        (prisma.review.findUnique as jest.Mock).mockResolvedValue({
            id: reviewCommentKey.reviewId,
        });
    });

    describe('create()', () => {
        test('should create the comment and return a ReviewCommentEntity', async () => {
            (prisma.reviewComment.create as jest.Mock).mockResolvedValue(
                reviewCommentObject
            );

            const result = await datasource.create(createReviewCommentData);

            expect(prisma.review.findUnique).toHaveBeenCalledWith(visibleReviewQuery);
            expect(result).toBeInstanceOf(ReviewCommentEntity);
            expect(prisma.reviewComment.create).toHaveBeenCalledWith({
                data: createReviewCommentData,
            });
        });

        test('should throw review NOT_FOUND when the review or its book is gone', async () => {
            (prisma.review.findUnique as jest.Mock).mockResolvedValue(null);

            await expect(datasource.create(createReviewCommentData)).rejects.toThrow(
                reviewNotFound
            );
            expect(prisma.reviewComment.create).not.toHaveBeenCalled();
        });

        test('should throw review NOT_FOUND when the review is deleted while commenting', async () => {
            (prisma.reviewComment.create as jest.Mock).mockRejectedValue(
                prismaError('P2003')
            );

            await expect(datasource.create(createReviewCommentData)).rejects.toThrow(
                reviewNotFound
            );
        });

        test('should rethrow unknown errors', async () => {
            (prisma.reviewComment.create as jest.Mock).mockRejectedValue(
                new Error('DB error')
            );

            await expect(datasource.create(createReviewCommentData)).rejects.toThrow(
                'DB error'
            );
        });
    });

    describe('update()', () => {
        test('should update only a comment the user wrote on that review', async () => {
            (prisma.reviewComment.update as jest.Mock).mockResolvedValue({
                ...reviewCommentObject,
                content: 'Edited comment',
            });

            const result = await datasource.update(updateReviewCommentData);

            expect(result.content).toBe('Edited comment');
            expect(prisma.reviewComment.update).toHaveBeenCalledWith({
                ...ownedComment,
                data: {content: 'Edited comment'},
            });
        });

        test('should throw comment NOT_FOUND when nothing matches', async () => {
            (prisma.reviewComment.update as jest.Mock).mockRejectedValue(
                prismaError('P2025')
            );

            await expect(datasource.update(updateReviewCommentData)).rejects.toThrow(
                commentNotFound
            );
        });
    });

    describe('delete()', () => {
        test('should delete only a comment the user wrote on that review', async () => {
            (prisma.reviewComment.delete as jest.Mock).mockResolvedValue(
                reviewCommentObject
            );

            const result = await datasource.delete(reviewCommentKey);

            expect(result).toBeInstanceOf(ReviewCommentEntity);
            expect(prisma.reviewComment.delete).toHaveBeenCalledWith(ownedComment);
        });

        test('should throw comment NOT_FOUND when nothing matches', async () => {
            (prisma.reviewComment.delete as jest.Mock).mockRejectedValue(
                prismaError('P2025')
            );

            await expect(datasource.delete(reviewCommentKey)).rejects.toThrow(
                commentNotFound
            );
        });
    });

    describe('getByReview()', () => {
        const where = {reviewId: 1};

        test('should return a page of comments, oldest first, with their author', async () => {
            (prisma.reviewComment.findMany as jest.Mock).mockResolvedValue([
                reviewCommentListItem,
            ]);
            (prisma.reviewComment.count as jest.Mock).mockResolvedValue(1);

            const result = await datasource.getByReview(getReviewCommentsQuery);

            expect(result).toEqual({
                page: 1,
                limit: 10,
                total: 1,
                items: [reviewCommentListItem],
            });
            expect(prisma.review.findUnique).toHaveBeenCalledWith(visibleReviewQuery);
            expect(prisma.reviewComment.count).toHaveBeenCalledWith({where});
            expect(prisma.reviewComment.findMany).toHaveBeenCalledWith({
                where,
                orderBy: [{createdAt: 'asc'}, {id: 'asc'}],
                skip: 0,
                take: 10,
                select: {
                    id: true,
                    content: true,
                    createdAt: true,
                    updatedAt: true,
                    user: {select: {id: true, username: true}},
                },
            });
        });

        test('should throw review NOT_FOUND when the review or its book is gone', async () => {
            (prisma.review.findUnique as jest.Mock).mockResolvedValue(null);

            await expect(datasource.getByReview(getReviewCommentsQuery)).rejects.toThrow(
                reviewNotFound
            );
            expect(prisma.reviewComment.findMany).not.toHaveBeenCalled();
        });

        test('should skip the comments of earlier pages', async () => {
            (prisma.reviewComment.findMany as jest.Mock).mockResolvedValue([]);
            (prisma.reviewComment.count as jest.Mock).mockResolvedValue(12);

            await datasource.getByReview({...getReviewCommentsQuery, page: 3, limit: 5});

            expect(prisma.reviewComment.findMany).toHaveBeenCalledWith(
                expect.objectContaining({skip: 10, take: 5})
            );
        });
    });
});
