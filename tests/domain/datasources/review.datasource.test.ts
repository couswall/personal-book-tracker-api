import {ReviewDatasource} from '@domain/datasources/review.datasource';
import {ReviewEntity} from '@domain/entities';
import {IPaginatedResult} from '@domain/interfaces/pagination.interfaces';
import {
    ICreateReviewData,
    IGetBookReviewsQuery,
    IReviewKey,
    IReviewListItem,
    IUpdateReviewData,
} from '@domain/interfaces/review.interfaces';
import {
    bookReviewsPage,
    createReviewData,
    getBookReviewsQuery,
    reviewEntity,
    reviewKey,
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
    }

    const datasource = new MockReviewDatasource();

    test('abstract class should include all its methods', () => {
        expect(typeof datasource.create).toBe('function');
        expect(typeof datasource.update).toBe('function');
        expect(typeof datasource.delete).toBe('function');
        expect(typeof datasource.getByBook).toBe('function');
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
});
