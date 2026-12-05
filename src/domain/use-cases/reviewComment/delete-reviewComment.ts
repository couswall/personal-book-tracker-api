import {ReviewCommentIdDto} from '@domain/dtos';
import {ReviewCommentEntity} from '@domain/entities';
import {ReviewCommentRepository} from '@domain/repositories/reviewComment.repository';
import {DeleteReviewCommentUseCase} from '@domain/use-cases/interfaces/reviewComment.interfaces';

export class DeleteReviewComment implements DeleteReviewCommentUseCase {
    constructor(private readonly repository: ReviewCommentRepository) {}

    execute(
        {reviewId, commentId}: ReviewCommentIdDto,
        userId: number
    ): Promise<ReviewCommentEntity> {
        return this.repository.delete({id: commentId, reviewId, userId});
    }
}
