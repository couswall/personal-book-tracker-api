import {UpdateReviewDto} from '@domain/dtos';
import {IReviewListItem} from '@domain/interfaces/review.interfaces';
import {ReviewRepository} from '@domain/repositories/review.repository';
import {UpdateReviewUseCase} from '@domain/use-cases/interfaces/review.interfaces';

export class UpdateReview implements UpdateReviewUseCase {
    constructor(private readonly repository: ReviewRepository) {}

    execute(
        {id, rating, review}: UpdateReviewDto,
        userId: number
    ): Promise<IReviewListItem> {
        return this.repository.update({id, userId, rating, review});
    }
}
