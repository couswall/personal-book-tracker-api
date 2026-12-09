import {prisma} from '@tests/setup';
import {ReviewSort} from '@domain/interfaces/review.interfaces';
import {ReviewDatasourceImpl} from '@infrastructure/datasources/review/review.datasource.impl';
import {getBookReviewsQuery, reviewListItem, reviewListRow} from '@tests/fixtures';

describe('review.datasource.impl getByBook() tests', () => {
    const datasource = new ReviewDatasourceImpl();
    const where = {book: {apiBookId: 'abc123', deletedAt: null}};

    const mockPage = (rows: (typeof reviewListRow)[], total: number) => {
        jest.mocked(prisma.review.findMany).mockResolvedValue(rows);
        jest.mocked(prisma.review.count).mockResolvedValue(total);
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('should return a page of reviews mapped to list items', async () => {
        mockPage([reviewListRow], 1);

        const result = await datasource.getByBook(getBookReviewsQuery);

        expect(result).toEqual({page: 1, limit: 10, total: 1, items: [reviewListItem]});
        expect(prisma.review.count).toHaveBeenCalledWith({where});
        expect(prisma.review.findMany).toHaveBeenCalledWith({
            where,
            orderBy: [{createdAt: 'desc'}, {id: 'desc'}],
            skip: 0,
            take: 10,
            include: {
                user: {select: {id: true, username: true}},
                _count: {select: {likes: true, comments: true}},
                likes: {where: {userId: 1}, select: {id: true}},
            },
        });
    });

    test('should skip the reviews of earlier pages', async () => {
        mockPage([], 12);

        await datasource.getByBook({...getBookReviewsQuery, page: 3, limit: 5});

        expect(prisma.review.findMany).toHaveBeenCalledWith(
            expect.objectContaining({skip: 10, take: 5})
        );
    });

    test('should set likedByMe to false when the user has not liked the review', async () => {
        mockPage([{...reviewListRow, likes: []}], 1);

        const {items} = await datasource.getByBook(getBookReviewsQuery);

        expect(items[0].likedByMe).toBe(false);
    });

    test('should return an empty page when the book has no reviews or is not saved', async () => {
        mockPage([], 0);

        const result = await datasource.getByBook(getBookReviewsQuery);

        expect(result).toEqual({page: 1, limit: 10, total: 0, items: []});
    });

    test.each([
        [4, {gte: 4, lt: 5}],
        [1, {gte: 1, lt: 2}],
        [5, {gte: 5, lt: 6}],
    ])(
        'should filter rating %p by its rounded-down star level in the list and the total',
        async (rating, ratingRange) => {
            mockPage([], 0);

            await datasource.getByBook({...getBookReviewsQuery, rating});

            const filteredWhere = {...where, rating: ratingRange};
            expect(prisma.review.findMany).toHaveBeenCalledWith(
                expect.objectContaining({where: filteredWhere})
            );
            expect(prisma.review.count).toHaveBeenCalledWith({where: filteredWhere});
        }
    );

    const sortCases: [ReviewSort, object[]][] = [
        ['newest', [{createdAt: 'desc'}, {id: 'desc'}]],
        ['oldest', [{createdAt: 'asc'}, {id: 'asc'}]],
        ['most_liked', [{likes: {_count: 'desc'}}, {createdAt: 'desc'}, {id: 'desc'}]],
    ];

    test.each(sortCases)(
        'should order the %p sort with a tie-breaker',
        async (sort, orderBy) => {
            mockPage([], 0);

            await datasource.getByBook({...getBookReviewsQuery, sort});

            expect(prisma.review.findMany).toHaveBeenCalledWith(
                expect.objectContaining({orderBy})
            );
        }
    );

    test('should apply a rating filter and a sort together', async () => {
        mockPage([], 0);

        await datasource.getByBook({
            ...getBookReviewsQuery,
            rating: 4,
            sort: 'most_liked',
        });

        expect(prisma.review.findMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: {...where, rating: {gte: 4, lt: 5}},
                orderBy: [{likes: {_count: 'desc'}}, {createdAt: 'desc'}, {id: 'desc'}],
            })
        );
    });
});
