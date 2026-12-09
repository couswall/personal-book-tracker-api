import {
    ApiBookIdDto,
    CreateReviewDto,
    GetBookReviewsDto,
    ReviewIdDto,
    UpdateReviewDto,
} from '@domain/dtos';
import {ReviewEntity} from '@domain/entities';
import {IPaginatedResult} from '@domain/interfaces/pagination.interfaces';
import {
    IReviewLikeStatus,
    IReviewListItem,
    IReviewSummary,
} from '@domain/interfaces/review.interfaces';

export interface CreateReviewUseCase {
    execute(dto: CreateReviewDto, userId: number): Promise<IReviewListItem>;
}

export interface UpdateReviewUseCase {
    execute(dto: UpdateReviewDto, userId: number): Promise<IReviewListItem>;
}

export interface DeleteReviewUseCase {
    execute(dto: ReviewIdDto, userId: number): Promise<ReviewEntity>;
}

export interface GetBookReviewsUseCase {
    execute(
        dto: GetBookReviewsDto,
        userId: number
    ): Promise<IPaginatedResult<IReviewListItem>>;
}

export interface GetMyBookReviewUseCase {
    execute(dto: ApiBookIdDto, userId: number): Promise<IReviewListItem | null>;
}

export interface GetReviewSummaryUseCase {
    execute(dto: ApiBookIdDto): Promise<IReviewSummary>;
}

export interface LikeReviewUseCase {
    execute(dto: ReviewIdDto, userId: number): Promise<IReviewLikeStatus>;
}

export interface UnlikeReviewUseCase {
    execute(dto: ReviewIdDto, userId: number): Promise<IReviewLikeStatus>;
}
