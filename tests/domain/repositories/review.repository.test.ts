import {ReviewEntity} from '@domain/entities';
import {IPaginatedResult} from '@domain/interfaces/pagination.interfaces';
import {
    IBookReviewKey,
    ICreateReviewData,
    IGetBookReviewsQuery,
    IReviewKey,
    IReviewLikeStatus,
    IReviewListItem,
    IReviewSummary,
    IUpdateReviewData,
} from '@domain/interfaces/review.interfaces';
import {ReviewRepository} from '@domain/repositories/review.repository';
import {
    bookReviewKey,
    bookReviewsPage,
    createReviewData,
    getBookReviewsQuery,
    likedStatus,
    reviewEntity,
    reviewKey,
    reviewListItem,
    reviewSummary,
    unlikedStatus,
    updateReviewData,
} from '@tests/fixtures';

describe('review.repository tests', () => {
    class MockReviewRepository implements ReviewRepository {
        async create(_data: ICreateReviewData): Promise<IReviewListItem> {
            return reviewListItem;
        }
        async update(_data: IUpdateReviewData): Promise<IReviewListItem> {
            return reviewListItem;
        }
        async delete(_key: IReviewKey): Promise<ReviewEntity> {
            return reviewEntity;
        }
        async getByBook(
            _query: IGetBookReviewsQuery
        ): Promise<IPaginatedResult<IReviewListItem>> {
            return bookReviewsPage;
        }
        async getMineByBook(_key: IBookReviewKey): Promise<IReviewListItem | null> {
            return reviewListItem;
        }
        async getSummary(_apiBookId: string): Promise<IReviewSummary> {
            return reviewSummary;
        }
        async like(_key: IReviewKey): Promise<IReviewLikeStatus> {
            return likedStatus;
        }
        async unlike(_key: IReviewKey): Promise<IReviewLikeStatus> {
            return unlikedStatus;
        }
    }

    const repository = new MockReviewRepository();

    test('abstract class should include all its methods', () => {
        expect(typeof repository.create).toBe('function');
        expect(typeof repository.update).toBe('function');
        expect(typeof repository.delete).toBe('function');
        expect(typeof repository.getByBook).toBe('function');
        expect(typeof repository.getMineByBook).toBe('function');
        expect(typeof repository.getSummary).toBe('function');
        expect(typeof repository.like).toBe('function');
        expect(typeof repository.unlike).toBe('function');
    });

    test.each([
        ['create', () => repository.create(createReviewData)],
        ['update', () => repository.update(updateReviewData)],
    ])('%s() should return the saved item with its author', async (_name, call) => {
        await expect(call()).resolves.toEqual(reviewListItem);
    });

    test('delete() should return a ReviewEntity', async () => {
        await expect(repository.delete(reviewKey)).resolves.toBeInstanceOf(ReviewEntity);
    });

    test('getByBook() should return a page of reviews', async () => {
        await expect(repository.getByBook(getBookReviewsQuery)).resolves.toEqual(
            bookReviewsPage
        );
    });

    test('getMineByBook() should return the user review', async () => {
        await expect(repository.getMineByBook(bookReviewKey)).resolves.toEqual(
            reviewListItem
        );
    });

    test('getSummary() should return the rating breakdown', async () => {
        await expect(repository.getSummary('abc123')).resolves.toEqual(reviewSummary);
    });

    test.each([
        ['like', () => repository.like(reviewKey), likedStatus],
        ['unlike', () => repository.unlike(reviewKey), unlikedStatus],
    ])('%s() should return the like status', async (_name, call, expected) => {
        await expect(call()).resolves.toEqual(expected);
    });
});
