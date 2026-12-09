import {ApiBookIdDto} from '@domain/dtos';
import {IReviewSummary} from '@domain/interfaces/review.interfaces';
import {ReviewRepository} from '@domain/repositories/review.repository';
import {GetReviewSummaryUseCase} from '@domain/use-cases/interfaces/review.interfaces';

export class GetReviewSummary implements GetReviewSummaryUseCase {
    constructor(private readonly repository: ReviewRepository) {}

    execute({apiBookId}: ApiBookIdDto): Promise<IReviewSummary> {
        return this.repository.getSummary(apiBookId);
    }
}
