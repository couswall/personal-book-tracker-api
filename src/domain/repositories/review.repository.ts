import {ReviewEntity} from '@domain/entities';
import {IPaginatedResult} from '@domain/interfaces/pagination.interfaces';
import {
    ICreateReviewData,
    IGetBookReviewsQuery,
    IReviewKey,
    IReviewListItem,
    IUpdateReviewData,
} from '@domain/interfaces/review.interfaces';

export abstract class ReviewRepository {
    abstract create(data: ICreateReviewData): Promise<ReviewEntity>;
    abstract update(data: IUpdateReviewData): Promise<ReviewEntity>;
    abstract delete(key: IReviewKey): Promise<ReviewEntity>;
    abstract getByBook(
        query: IGetBookReviewsQuery
    ): Promise<IPaginatedResult<IReviewListItem>>;
}
