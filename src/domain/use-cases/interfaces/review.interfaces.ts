import {CreateReviewDto, ReviewIdDto, UpdateReviewDto} from '@domain/dtos';
import {ReviewEntity} from '@domain/entities';

export interface CreateReviewUseCase {
    execute(dto: CreateReviewDto, userId: number): Promise<ReviewEntity>;
}

export interface UpdateReviewUseCase {
    execute(dto: UpdateReviewDto, userId: number): Promise<ReviewEntity>;
}

export interface DeleteReviewUseCase {
    execute(dto: ReviewIdDto, userId: number): Promise<ReviewEntity>;
}
