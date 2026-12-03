import {prisma} from '@tests/setup';
import {Prisma} from '@/generated/prisma';
import {ReviewEntity} from '@domain/entities';
import {CustomError} from '@domain/errors/custom.error';
import {ERROR_MESSAGES} from '@infrastructure/constants';
import {ReviewDatasourceImpl} from '@infrastructure/datasources/review.datasource.impl';
import {
    createReviewData,
    reviewKey,
    reviewObject,
    updateReviewData,
} from '@tests/fixtures';

const prismaError = (code: string) =>
    new Prisma.PrismaClientKnownRequestError('Prisma error', {
        code,
        clientVersion: '0.0.0',
    });

describe('review.datasource.impl tests', () => {
    const datasource = new ReviewDatasourceImpl();
    const {ALREADY_EXISTS, NOT_FOUND} = ERROR_MESSAGES.REVIEW;
    const ownedReview = {where: {id: reviewKey.id, userId: reviewKey.userId}};

    beforeEach(() => {
        jest.clearAllMocks();
        // Default aggregate: the book has 2 reviews averaging 4.5
        (prisma.review.aggregate as jest.Mock).mockResolvedValue({
            _avg: {rating: 4.5},
            _count: {_all: 2},
        });
    });

    const expectBookRatingUpdated = (averageRating: number, reviewCount: number) => {
        expect(prisma.review.aggregate).toHaveBeenCalledWith({
            where: {bookId: reviewObject.bookId},
            _avg: {rating: true},
            _count: {_all: true},
        });
        expect(prisma.book.update).toHaveBeenCalledWith({
            where: {id: reviewObject.bookId},
            data: {averageRating, reviewCount},
        });
    };

    describe('create()', () => {
        test('should create the review, update the book rating and return a ReviewEntity', async () => {
            (prisma.review.create as jest.Mock).mockResolvedValue(reviewObject);

            const result = await datasource.create(createReviewData);

            expect(result).toBeInstanceOf(ReviewEntity);
            expect(prisma.review.create).toHaveBeenCalledWith({data: createReviewData});
            expectBookRatingUpdated(4.5, 2);
        });

        test('should throw ALREADY_EXISTS when the user already reviewed the book', async () => {
            (prisma.review.create as jest.Mock).mockRejectedValue(prismaError('P2002'));

            await expect(datasource.create(createReviewData)).rejects.toThrow(
                CustomError.badRequest(ALREADY_EXISTS)
            );
            expect(prisma.book.update).not.toHaveBeenCalled();
        });

        test('should rethrow unknown errors', async () => {
            (prisma.review.create as jest.Mock).mockRejectedValue(new Error('DB error'));

            await expect(datasource.create(createReviewData)).rejects.toThrow('DB error');
        });
    });

    describe('update()', () => {
        test('should update only the user own review and recompute the book rating', async () => {
            (prisma.review.update as jest.Mock).mockResolvedValue(reviewObject);

            const result = await datasource.update(updateReviewData);

            expect(result).toBeInstanceOf(ReviewEntity);
            expect(prisma.review.update).toHaveBeenCalledWith({
                ...ownedReview,
                data: {rating: updateReviewData.rating, review: undefined},
            });
            expectBookRatingUpdated(4.5, 2);
        });

        test('should throw NOT_FOUND when the review is missing or not the user own', async () => {
            (prisma.review.update as jest.Mock).mockRejectedValue(prismaError('P2025'));

            await expect(datasource.update(updateReviewData)).rejects.toThrow(
                CustomError.notFound(NOT_FOUND)
            );
        });

        test('should rethrow unknown errors', async () => {
            (prisma.review.update as jest.Mock).mockRejectedValue(new Error('DB error'));

            await expect(datasource.update(updateReviewData)).rejects.toThrow('DB error');
        });
    });

    describe('delete()', () => {
        test('should delete the user own review and recompute the book rating', async () => {
            (prisma.review.delete as jest.Mock).mockResolvedValue(reviewObject);

            const result = await datasource.delete(reviewKey);

            expect(result).toBeInstanceOf(ReviewEntity);
            expect(prisma.review.delete).toHaveBeenCalledWith(ownedReview);
            expectBookRatingUpdated(4.5, 2);
        });

        test('should set the average to 0 when the last review is deleted', async () => {
            (prisma.review.delete as jest.Mock).mockResolvedValue(reviewObject);
            (prisma.review.aggregate as jest.Mock).mockResolvedValue({
                _avg: {rating: null},
                _count: {_all: 0},
            });

            await datasource.delete(reviewKey);

            expect(prisma.book.update).toHaveBeenCalledWith({
                where: {id: reviewObject.bookId},
                data: {averageRating: 0, reviewCount: 0},
            });
        });

        test('should throw NOT_FOUND when the review is missing or not the user own', async () => {
            (prisma.review.delete as jest.Mock).mockRejectedValue(prismaError('P2025'));

            await expect(datasource.delete(reviewKey)).rejects.toThrow(
                CustomError.notFound(NOT_FOUND)
            );
        });

        test('should rethrow unknown errors', async () => {
            (prisma.review.delete as jest.Mock).mockRejectedValue(new Error('DB error'));

            await expect(datasource.delete(reviewKey)).rejects.toThrow('DB error');
        });
    });
});
