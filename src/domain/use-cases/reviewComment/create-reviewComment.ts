import {CreateReviewCommentDto} from '@domain/dtos';
import {IReviewCommentListItem} from '@domain/interfaces/reviewComment.interfaces';
import {ReviewCommentRepository} from '@domain/repositories/reviewComment.repository';
import {CreateReviewCommentUseCase} from '@domain/use-cases/interfaces/reviewComment.interfaces';

export class CreateReviewComment implements CreateReviewCommentUseCase {
    constructor(private readonly repository: ReviewCommentRepository) {}

    execute(
        {reviewId, content}: CreateReviewCommentDto,
        userId: number
    ): Promise<IReviewCommentListItem> {
        return this.repository.create({reviewId, userId, content});
    }
}
