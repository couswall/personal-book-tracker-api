import {ReviewIdDto} from '@domain/dtos';
import {ReviewEntity} from '@domain/entities';
import {ReviewRepository} from '@domain/repositories/review.repository';
import {DeleteReviewUseCase} from '@domain/use-cases/interfaces/review.interfaces';

export class DeleteReview implements DeleteReviewUseCase {
    constructor(private readonly repository: ReviewRepository) {}

    execute({id}: ReviewIdDto, userId: number): Promise<ReviewEntity> {
        return this.repository.delete({id, userId});
    }
}
