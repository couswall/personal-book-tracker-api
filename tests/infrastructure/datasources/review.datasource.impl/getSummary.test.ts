import {prisma} from '@tests/setup';
import {ReviewDatasourceImpl} from '@infrastructure/datasources/review/review.datasource.impl';
import {reviewRatingCountRow} from '@tests/fixtures';

describe('review.datasource.impl getSummary() tests', () => {
    const datasource = new ReviewDatasourceImpl();

    const mockRows = (rows: ReturnType<typeof reviewRatingCountRow>[]) => {
        jest.mocked(prisma.review.groupBy).mockResolvedValue(rows);
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('should count every review of the book by rating, with no rating filter', async () => {
        mockRows([]);

        await datasource.getSummary('abc123');

        expect(prisma.review.groupBy).toHaveBeenCalledWith({
            by: ['rating'],
            where: {book: {apiBookId: 'abc123', deletedAt: null}},
            _count: {_all: true},
        });
    });

    test('should put half stars in the star level below them', async () => {
        mockRows([
            reviewRatingCountRow(5, 1),
            reviewRatingCountRow(4.5, 2),
            reviewRatingCountRow(4, 1),
            reviewRatingCountRow(1.5, 1),
        ]);

        const summary = await datasource.getSummary('abc123');

        expect(summary).toEqual({
            total: 5,
            averageRating: 3.9,
            breakdown: [
                {stars: 5, count: 1},
                {stars: 4, count: 3},
                {stars: 3, count: 0},
                {stars: 2, count: 0},
                {stars: 1, count: 1},
            ],
        });
    });

    test('should return zeros for every star level when the book has no reviews', async () => {
        mockRows([]);

        const summary = await datasource.getSummary('abc123');

        expect(summary).toEqual({
            total: 0,
            averageRating: 0,
            breakdown: [5, 4, 3, 2, 1].map((stars) => ({stars, count: 0})),
        });
    });

    test('should round the average rating to one decimal', async () => {
        mockRows([reviewRatingCountRow(4.5, 1), reviewRatingCountRow(4, 2)]);

        const {averageRating} = await datasource.getSummary('abc123');

        expect(averageRating).toBe(4.2);
    });
});
