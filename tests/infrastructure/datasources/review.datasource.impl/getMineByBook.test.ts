import {prisma} from '@tests/setup';
import {ReviewDatasourceImpl} from '@infrastructure/datasources/review/review.datasource.impl';
import {bookReviewKey, reviewListItem, reviewListRow} from '@tests/fixtures';

describe('review.datasource.impl getMineByBook() tests', () => {
    const datasource = new ReviewDatasourceImpl();

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("should return the user's review mapped to a list item", async () => {
        (prisma.review.findFirst as jest.Mock).mockResolvedValue(reviewListRow);

        const result = await datasource.getMineByBook(bookReviewKey);

        expect(result).toEqual(reviewListItem);
        expect(prisma.review.findFirst).toHaveBeenCalledWith({
            where: {userId: 1, book: {apiBookId: 'abc123', deletedAt: null}},
            include: {
                user: {select: {id: true, username: true}},
                _count: {select: {likes: true, comments: true}},
                likes: {where: {userId: 1}, select: {id: true}},
            },
        });
    });

    test('should return null when the user has not reviewed the book', async () => {
        (prisma.review.findFirst as jest.Mock).mockResolvedValue(null);

        const result = await datasource.getMineByBook(bookReviewKey);

        expect(result).toBeNull();
    });
});
