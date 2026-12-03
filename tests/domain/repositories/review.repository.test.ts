import {ReviewEntity} from '@domain/entities';
import {IPaginatedResult} from '@domain/interfaces/pagination.interfaces';
import {
    ICreateReviewData,
    IGetBookReviewsQuery,
    IReviewKey,
    IReviewListItem,
    IUpdateReviewData,
} from '@domain/interfaces/review.interfaces';
import {ReviewRepository} from '@domain/repositories/review.repository';
import {
    bookReviewsPage,
    createReviewData,
    getBookReviewsQuery,
    reviewEntity,
    reviewKey,
    updateReviewData,
} from '@tests/fixtures';

describe('review.repository tests', () => {
    class MockReviewRepository implements ReviewRepository {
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

    const repository = new MockReviewRepository();

    test('abstract class should include all its methods', () => {
        expect(typeof repository.create).toBe('function');
        expect(typeof repository.update).toBe('function');
        expect(typeof repository.delete).toBe('function');
        expect(typeof repository.getByBook).toBe('function');
    });

    test.each([
        ['create', () => repository.create(createReviewData)],
        ['update', () => repository.update(updateReviewData)],
        ['delete', () => repository.delete(reviewKey)],
    ])('%s() should return a ReviewEntity', async (_name, call) => {
        await expect(call()).resolves.toBeInstanceOf(ReviewEntity);
    });

    test('getByBook() should return a page of reviews', async () => {
        await expect(repository.getByBook(getBookReviewsQuery)).resolves.toEqual(
            bookReviewsPage
        );
    });
});
