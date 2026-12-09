import {ReviewDatasource} from '@domain/datasources/review.datasource';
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

describe('review.datasource tests', () => {
    class MockReviewDatasource implements ReviewDatasource {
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

    const datasource = new MockReviewDatasource();

    test('abstract class should include all its methods', () => {
        expect(typeof datasource.create).toBe('function');
        expect(typeof datasource.update).toBe('function');
        expect(typeof datasource.delete).toBe('function');
        expect(typeof datasource.getByBook).toBe('function');
        expect(typeof datasource.getMineByBook).toBe('function');
        expect(typeof datasource.getSummary).toBe('function');
        expect(typeof datasource.like).toBe('function');
        expect(typeof datasource.unlike).toBe('function');
    });

    test.each([
        ['create', () => datasource.create(createReviewData)],
        ['update', () => datasource.update(updateReviewData)],
    ])('%s() should return the saved item with its author', async (_name, call) => {
        await expect(call()).resolves.toEqual(reviewListItem);
    });

    test('delete() should return a ReviewEntity', async () => {
        await expect(datasource.delete(reviewKey)).resolves.toBeInstanceOf(ReviewEntity);
    });

    test('getByBook() should return a page of reviews', async () => {
        await expect(datasource.getByBook(getBookReviewsQuery)).resolves.toEqual(
            bookReviewsPage
        );
    });

    test('getMineByBook() should return the user review', async () => {
        await expect(datasource.getMineByBook(bookReviewKey)).resolves.toEqual(
            reviewListItem
        );
    });

    test('getSummary() should return the rating breakdown', async () => {
        await expect(datasource.getSummary('abc123')).resolves.toEqual(reviewSummary);
    });

    test.each([
        ['like', () => datasource.like(reviewKey), likedStatus],
        ['unlike', () => datasource.unlike(reviewKey), unlikedStatus],
    ])('%s() should return the like status', async (_name, call, expected) => {
        await expect(call()).resolves.toEqual(expected);
    });
});
