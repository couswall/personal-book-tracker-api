import {ReviewCommentDatasource} from '@domain/datasources/reviewComment.datasource';
import {ReviewCommentEntity} from '@domain/entities';
import {IPaginatedResult} from '@domain/interfaces/pagination.interfaces';
import {
    ICreateReviewCommentData,
    IGetReviewCommentsQuery,
    IReviewCommentKey,
    IReviewCommentListItem,
    IUpdateReviewCommentData,
} from '@domain/interfaces/reviewComment.interfaces';
import {ReviewCommentRepository} from '@domain/repositories/reviewComment.repository';

export class ReviewCommentRepositoryImpl implements ReviewCommentRepository {
    constructor(private readonly datasource: ReviewCommentDatasource) {}

    create(data: ICreateReviewCommentData): Promise<IReviewCommentListItem> {
        return this.datasource.create(data);
    }

    update(data: IUpdateReviewCommentData): Promise<IReviewCommentListItem> {
        return this.datasource.update(data);
    }

    delete(key: IReviewCommentKey): Promise<ReviewCommentEntity> {
        return this.datasource.delete(key);
    }

    getByReview(
        query: IGetReviewCommentsQuery
    ): Promise<IPaginatedResult<IReviewCommentListItem>> {
        return this.datasource.getByReview(query);
    }
}
