import {prisma, prismaError} from '@tests/setup';
import {CustomError} from '@domain/errors/custom.error';
import {ERROR_MESSAGES, PRISMA_ERROR} from '@infrastructure/constants';
import {ReviewDatasourceImpl} from '@infrastructure/datasources/review/review.datasource.impl';
import {reviewKey} from '@tests/fixtures';

describe('review.datasource.impl like()/unlike() tests', () => {
    const datasource = new ReviewDatasourceImpl();
    const notFound = CustomError.notFound(ERROR_MESSAGES.REVIEW.NOT_FOUND);
    const countQuery = {
        where: {id: reviewKey.id, book: {deletedAt: null}},
        select: {_count: {select: {likes: true}}},
    };

    beforeEach(() => {
        jest.clearAllMocks();
        (prisma.reviewLike.upsert as jest.Mock).mockResolvedValue({});
        (prisma.reviewLike.deleteMany as jest.Mock).mockResolvedValue({count: 1});
        (prisma.review.findUnique as jest.Mock).mockResolvedValue({_count: {likes: 3}});
    });

    describe('like()', () => {
        test('should save the like once and return the new count', async () => {
            const result = await datasource.like(reviewKey);

            expect(prisma.reviewLike.upsert).toHaveBeenCalledWith({
                where: {
                    reviewId_userId: {reviewId: reviewKey.id, userId: reviewKey.userId},
                },
                create: {reviewId: reviewKey.id, userId: reviewKey.userId},
                update: {},
            });
            expect(prisma.review.findUnique).toHaveBeenCalledWith(countQuery);
            expect(result).toEqual({likeCount: 3, likedByMe: true});
        });

        test('should keep the same count when the user likes twice', async () => {
            const first = await datasource.like(reviewKey);
            const second = await datasource.like(reviewKey);

            expect(first).toEqual(second);
            expect(prisma.reviewLike.upsert).toHaveBeenCalledTimes(2);
        });

        test('should throw NOT_FOUND when the review does not exist', async () => {
            (prisma.reviewLike.upsert as jest.Mock).mockRejectedValue(
                prismaError(PRISMA_ERROR.FOREIGN_KEY_VIOLATION)
            );

            await expect(datasource.like(reviewKey)).rejects.toThrow(notFound);
            expect(prisma.review.findUnique).not.toHaveBeenCalled();
        });

        test('should throw NOT_FOUND when the book of the review is deleted', async () => {
            (prisma.review.findUnique as jest.Mock).mockResolvedValue(null);

            await expect(datasource.like(reviewKey)).rejects.toThrow(notFound);
        });

        test('should return the current count when a parallel like already saved it', async () => {
            (prisma.reviewLike.upsert as jest.Mock).mockRejectedValue(
                prismaError(PRISMA_ERROR.UNIQUE_VIOLATION)
            );

            const result = await datasource.like(reviewKey);

            expect(prisma.review.findUnique).toHaveBeenCalledWith(countQuery);
            expect(result).toEqual({likeCount: 3, likedByMe: true});
        });

        test('should throw NOT_FOUND when a parallel like happens and the review is gone', async () => {
            (prisma.reviewLike.upsert as jest.Mock).mockRejectedValue(
                prismaError(PRISMA_ERROR.UNIQUE_VIOLATION)
            );
            (prisma.review.findUnique as jest.Mock).mockResolvedValue(null);

            await expect(datasource.like(reviewKey)).rejects.toThrow(notFound);
        });

        test('should rethrow unknown errors', async () => {
            const error = new Error('Database down');
            (prisma.reviewLike.upsert as jest.Mock).mockRejectedValue(error);

            await expect(datasource.like(reviewKey)).rejects.toThrow(error);
        });
    });

    describe('unlike()', () => {
        test('should remove the user like and return the new count', async () => {
            (prisma.review.findUnique as jest.Mock).mockResolvedValue({
                _count: {likes: 2},
            });

            const result = await datasource.unlike(reviewKey);

            expect(prisma.reviewLike.deleteMany).toHaveBeenCalledWith({
                where: {reviewId: reviewKey.id, userId: reviewKey.userId},
            });
            expect(prisma.review.findUnique).toHaveBeenCalledWith(countQuery);
            expect(result).toEqual({likeCount: 2, likedByMe: false});
        });

        test('should not fail when the user had not liked the review', async () => {
            (prisma.reviewLike.deleteMany as jest.Mock).mockResolvedValue({count: 0});

            const result = await datasource.unlike(reviewKey);

            expect(result).toEqual({likeCount: 3, likedByMe: false});
        });

        test('should throw NOT_FOUND when the review or its book does not exist', async () => {
            (prisma.review.findUnique as jest.Mock).mockResolvedValue(null);

            await expect(datasource.unlike(reviewKey)).rejects.toThrow(notFound);
        });

        test('should rethrow unknown errors', async () => {
            const error = new Error('Database down');
            (prisma.reviewLike.deleteMany as jest.Mock).mockRejectedValue(error);

            await expect(datasource.unlike(reviewKey)).rejects.toThrow(error);
        });
    });
});
