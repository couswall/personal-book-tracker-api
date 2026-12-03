import {UpdateReviewDto} from '@domain/dtos';
import {ReviewEntity} from '@domain/entities';
import {ReviewRepository} from '@domain/repositories/review.repository';
import {UpdateReviewUseCase} from '@domain/use-cases/interfaces/review.interfaces';

export class UpdateReview implements UpdateReviewUseCase {
    constructor(private readonly repository: ReviewRepository) {}

    execute(
        {id, rating, review}: UpdateReviewDto,
        userId: number
    ): Promise<ReviewEntity> {
        return this.repository.update({id, userId, rating, review});
    }
}
