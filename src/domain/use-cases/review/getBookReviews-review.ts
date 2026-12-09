import {GetBookReviewsDto} from '@domain/dtos';
import {IPaginatedResult} from '@domain/interfaces/pagination.interfaces';
import {IReviewListItem} from '@domain/interfaces/review.interfaces';
import {ReviewRepository} from '@domain/repositories/review.repository';
import {GetBookReviewsUseCase} from '@domain/use-cases/interfaces/review.interfaces';

export class GetBookReviews implements GetBookReviewsUseCase {
    constructor(private readonly repository: ReviewRepository) {}

    execute(
        {apiBookId, page, limit, rating, sort}: GetBookReviewsDto,
        userId: number
    ): Promise<IPaginatedResult<IReviewListItem>> {
        return this.repository.getByBook({apiBookId, userId, page, limit, rating, sort});
    }
}
