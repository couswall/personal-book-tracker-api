import {GetMyBookReviewDto} from '@domain/dtos';
import {IReviewListItem} from '@domain/interfaces/review.interfaces';
import {ReviewRepository} from '@domain/repositories/review.repository';
import {GetMyBookReviewUseCase} from '@domain/use-cases/interfaces/review.interfaces';

export class GetMyBookReview implements GetMyBookReviewUseCase {
    constructor(private readonly repository: ReviewRepository) {}

    execute(
        {apiBookId}: GetMyBookReviewDto,
        userId: number
    ): Promise<IReviewListItem | null> {
        return this.repository.getMineByBook({apiBookId, userId});
    }
}
