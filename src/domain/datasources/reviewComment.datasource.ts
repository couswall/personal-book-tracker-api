import {ReviewCommentEntity} from '@domain/entities';
import {IPaginatedResult} from '@domain/interfaces/pagination.interfaces';
import {
    ICreateReviewCommentData,
    IGetReviewCommentsQuery,
    IReviewCommentKey,
    IReviewCommentListItem,
    IUpdateReviewCommentData,
} from '@domain/interfaces/reviewComment.interfaces';

export abstract class ReviewCommentDatasource {
    abstract create(data: ICreateReviewCommentData): Promise<IReviewCommentListItem>;
    abstract update(data: IUpdateReviewCommentData): Promise<IReviewCommentListItem>;
    abstract delete(key: IReviewCommentKey): Promise<ReviewCommentEntity>;
    abstract getByReview(
        query: IGetReviewCommentsQuery
    ): Promise<IPaginatedResult<IReviewCommentListItem>>;
}
