import {
    CreateReviewCommentDto,
    GetReviewCommentsDto,
    ReviewCommentIdDto,
    UpdateReviewCommentDto,
} from '@domain/dtos';
import {ReviewCommentEntity} from '@domain/entities';
import {IPaginatedResult} from '@domain/interfaces/pagination.interfaces';
import {IReviewCommentListItem} from '@domain/interfaces/reviewComment.interfaces';

export interface CreateReviewCommentUseCase {
    execute(dto: CreateReviewCommentDto, userId: number): Promise<IReviewCommentListItem>;
}

export interface UpdateReviewCommentUseCase {
    execute(dto: UpdateReviewCommentDto, userId: number): Promise<IReviewCommentListItem>;
}

export interface DeleteReviewCommentUseCase {
    execute(dto: ReviewCommentIdDto, userId: number): Promise<ReviewCommentEntity>;
}

export interface GetReviewCommentsUseCase {
    execute(dto: GetReviewCommentsDto): Promise<IPaginatedResult<IReviewCommentListItem>>;
}
