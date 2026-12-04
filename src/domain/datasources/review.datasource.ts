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

export abstract class ReviewDatasource {
    abstract create(data: ICreateReviewData): Promise<IReviewListItem>;
    abstract update(data: IUpdateReviewData): Promise<IReviewListItem>;
    abstract delete(key: IReviewKey): Promise<ReviewEntity>;
    abstract getByBook(
        query: IGetBookReviewsQuery
    ): Promise<IPaginatedResult<IReviewListItem>>;
    abstract like(key: IReviewKey): Promise<IReviewLikeStatus>;
    abstract unlike(key: IReviewKey): Promise<IReviewLikeStatus>;
}
