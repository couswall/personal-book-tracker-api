import {UpdateReviewCommentDto} from '@domain/dtos';
import {IReviewCommentListItem} from '@domain/interfaces/reviewComment.interfaces';
import {ReviewCommentRepository} from '@domain/repositories/reviewComment.repository';
import {UpdateReviewCommentUseCase} from '@domain/use-cases/interfaces/reviewComment.interfaces';

export class UpdateReviewComment implements UpdateReviewCommentUseCase {
    constructor(private readonly repository: ReviewCommentRepository) {}

    execute(
        {reviewId, commentId, content}: UpdateReviewCommentDto,
        userId: number
    ): Promise<IReviewCommentListItem> {
        return this.repository.update({id: commentId, reviewId, userId, content});
    }
}
