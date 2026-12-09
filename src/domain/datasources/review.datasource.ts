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

export abstract class ReviewDatasource {
    abstract create(data: ICreateReviewData): Promise<IReviewListItem>;
    abstract update(data: IUpdateReviewData): Promise<IReviewListItem>;
    abstract delete(key: IReviewKey): Promise<ReviewEntity>;
    abstract getByBook(
        query: IGetBookReviewsQuery
    ): Promise<IPaginatedResult<IReviewListItem>>;
    abstract getMineByBook(key: IBookReviewKey): Promise<IReviewListItem | null>;
    abstract getSummary(apiBookId: string): Promise<IReviewSummary>;
    abstract like(key: IReviewKey): Promise<IReviewLikeStatus>;
    abstract unlike(key: IReviewKey): Promise<IReviewLikeStatus>;
}
