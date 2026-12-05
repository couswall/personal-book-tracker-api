import {ReviewIdDto} from '@domain/dtos';
import {IReviewLikeStatus} from '@domain/interfaces/review.interfaces';
import {ReviewRepository} from '@domain/repositories/review.repository';
import {LikeReviewUseCase} from '@domain/use-cases/interfaces/review.interfaces';

export class LikeReview implements LikeReviewUseCase {
    constructor(private readonly repository: ReviewRepository) {}

    execute({id}: ReviewIdDto, userId: number): Promise<IReviewLikeStatus> {
        return this.repository.like({id, userId});
    }
}
