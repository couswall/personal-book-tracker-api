import {ReviewIdDto} from '@domain/dtos';
import {IReviewLikeStatus} from '@domain/interfaces/review.interfaces';
import {ReviewRepository} from '@domain/repositories/review.repository';
import {UnlikeReviewUseCase} from '@domain/use-cases/interfaces/review.interfaces';

export class UnlikeReview implements UnlikeReviewUseCase {
    constructor(private readonly repository: ReviewRepository) {}

    execute({id}: ReviewIdDto, userId: number): Promise<IReviewLikeStatus> {
        return this.repository.unlike({id, userId});
    }
}
