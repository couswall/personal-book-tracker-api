import {prisma} from '@tests/setup';
import {ReviewDatasourceImpl} from '@infrastructure/datasources/review/review.datasource.impl';
import {getBookReviewsQuery, reviewListItem, reviewListRow} from '@tests/fixtures';

describe('review.datasource.impl getByBook() tests', () => {
    const datasource = new ReviewDatasourceImpl();
    const where = {book: {apiBookId: 'abc123', deletedAt: null}};

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('should return a page of reviews mapped to list items', async () => {
        (prisma.review.findMany as jest.Mock).mockResolvedValue([reviewListRow]);
        (prisma.review.count as jest.Mock).mockResolvedValue(1);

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
        (prisma.review.findMany as jest.Mock).mockResolvedValue([]);
        (prisma.review.count as jest.Mock).mockResolvedValue(12);

        await datasource.getByBook({...getBookReviewsQuery, page: 3, limit: 5});

        expect(prisma.review.findMany).toHaveBeenCalledWith(
            expect.objectContaining({skip: 10, take: 5})
        );
    });

    test('should set likedByMe to false when the user has not liked the review', async () => {
        (prisma.review.findMany as jest.Mock).mockResolvedValue([
            {...reviewListRow, likes: []},
        ]);
        (prisma.review.count as jest.Mock).mockResolvedValue(1);

        const {items} = await datasource.getByBook(getBookReviewsQuery);

        expect(items[0].likedByMe).toBe(false);
    });

    test('should return an empty page when the book has no reviews or is not saved', async () => {
        (prisma.review.findMany as jest.Mock).mockResolvedValue([]);
        (prisma.review.count as jest.Mock).mockResolvedValue(0);

        const result = await datasource.getByBook(getBookReviewsQuery);

        expect(result).toEqual({page: 1, limit: 10, total: 0, items: []});
    });
});
