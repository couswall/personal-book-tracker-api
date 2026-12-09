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
import {ReviewRepository} from '@domain/repositories/review.repository';

export class ReviewRepositoryImpl implements ReviewRepository {
    constructor(private readonly datasource: ReviewDatasource) {}

    create(data: ICreateReviewData): Promise<IReviewListItem> {
        return this.datasource.create(data);
    }

    update(data: IUpdateReviewData): Promise<IReviewListItem> {
        return this.datasource.update(data);
    }

    delete(key: IReviewKey): Promise<ReviewEntity> {
        return this.datasource.delete(key);
    }

    getByBook(query: IGetBookReviewsQuery): Promise<IPaginatedResult<IReviewListItem>> {
        return this.datasource.getByBook(query);
    }

    getMineByBook(key: IBookReviewKey): Promise<IReviewListItem | null> {
        return this.datasource.getMineByBook(key);
    }

    getSummary(apiBookId: string): Promise<IReviewSummary> {
        return this.datasource.getSummary(apiBookId);
    }

    like(key: IReviewKey): Promise<IReviewLikeStatus> {
        return this.datasource.like(key);
    }

    unlike(key: IReviewKey): Promise<IReviewLikeStatus> {
        return this.datasource.unlike(key);
    }
}
