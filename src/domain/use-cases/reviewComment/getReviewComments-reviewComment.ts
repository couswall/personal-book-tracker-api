import {GetReviewCommentsDto} from '@domain/dtos';
import {IPaginatedResult} from '@domain/interfaces/pagination.interfaces';
import {IReviewCommentListItem} from '@domain/interfaces/reviewComment.interfaces';
import {ReviewCommentRepository} from '@domain/repositories/reviewComment.repository';
import {GetReviewCommentsUseCase} from '@domain/use-cases/interfaces/reviewComment.interfaces';

export class GetReviewComments implements GetReviewCommentsUseCase {
    constructor(private readonly repository: ReviewCommentRepository) {}

    execute({
        reviewId,
        page,
        limit,
    }: GetReviewCommentsDto): Promise<IPaginatedResult<IReviewCommentListItem>> {
        return this.repository.getByReview({reviewId, page, limit});
    }
}
