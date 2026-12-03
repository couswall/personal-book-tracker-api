import {CreateReviewDto} from '@domain/dtos';
import {ReviewEntity} from '@domain/entities';
import {BookRepository} from '@domain/repositories/book.repository';
import {ReviewRepository} from '@domain/repositories/review.repository';
import {CreateReviewUseCase} from '@domain/use-cases/interfaces/review.interfaces';

export class CreateReview implements CreateReviewUseCase {
    constructor(
        private readonly repository: ReviewRepository,
        private readonly bookRepository: BookRepository
    ) {}

    async execute(
        {apiBookId, rating, review}: CreateReviewDto,
        userId: number
    ): Promise<ReviewEntity> {
        // The client sends the Google id; our tables use the local book id.
        const {id: bookId} = await this.bookRepository.findOrCreateByApiId(apiBookId);

        return this.repository.create({userId, bookId, rating, review});
    }
}
