import {ReviewDatasource} from '@domain/datasources/review.datasource';
import {ReviewEntity} from '@domain/entities';
import {IPaginatedResult} from '@domain/interfaces/pagination.interfaces';
import {
    ICreateReviewData,
    IGetBookReviewsQuery,
    IReviewKey,
    IReviewLikeStatus,
    IReviewListItem,
    IUpdateReviewData,
} from '@domain/interfaces/review.interfaces';
import {
    bookReviewsPage,
    createReviewData,
    getBookReviewsQuery,
    likedStatus,
    reviewEntity,
    reviewKey,
    unlikedStatus,
    updateReviewData,
} from '@tests/fixtures';

describe('review.datasource tests', () => {
    class MockReviewDatasource implements ReviewDatasource {
        async create(_data: ICreateReviewData): Promise<ReviewEntity> {
            return reviewEntity;
        }
        async update(_data: IUpdateReviewData): Promise<ReviewEntity> {
            return reviewEntity;
        }
        async delete(_key: IReviewKey): Promise<ReviewEntity> {
            return reviewEntity;
        }
        async getByBook(
            _query: IGetBookReviewsQuery
        ): Promise<IPaginatedResult<IReviewListItem>> {
            return bookReviewsPage;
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
        expect(typeof datasource.like).toBe('function');
        expect(typeof datasource.unlike).toBe('function');
    });

    test.each([
        ['create', () => datasource.create(createReviewData)],
        ['update', () => datasource.update(updateReviewData)],
        ['delete', () => datasource.delete(reviewKey)],
    ])('%s() should return a ReviewEntity', async (_name, call) => {
        await expect(call()).resolves.toBeInstanceOf(ReviewEntity);
    });

    test('getByBook() should return a page of reviews', async () => {
        await expect(datasource.getByBook(getBookReviewsQuery)).resolves.toEqual(
            bookReviewsPage
        );
    });

    test.each([
        ['like', () => datasource.like(reviewKey), likedStatus],
        ['unlike', () => datasource.unlike(reviewKey), unlikedStatus],
    ])('%s() should return the like status', async (_name, call, expected) => {
        await expect(call()).resolves.toEqual(expected);
    });
});
