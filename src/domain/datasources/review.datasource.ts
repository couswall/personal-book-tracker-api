import {ReviewEntity} from '@domain/entities';
import {
    ICreateReviewData,
    IReviewKey,
    IUpdateReviewData,
} from '@domain/interfaces/review.interfaces';

export abstract class ReviewDatasource {
    abstract create(data: ICreateReviewData): Promise<ReviewEntity>;
    abstract update(data: IUpdateReviewData): Promise<ReviewEntity>;
    abstract delete(key: IReviewKey): Promise<ReviewEntity>;
}
