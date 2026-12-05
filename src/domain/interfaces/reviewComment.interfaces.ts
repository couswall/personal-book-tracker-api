import {IPagination} from '@domain/interfaces/pagination.interfaces';
import {IReviewAuthor} from '@domain/interfaces/review.interfaces';

export interface IReviewCommentFromObject {
    id: number;
    reviewId: number;
    userId: number;
    content: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface ICreateReviewCommentDto {
    reviewId?: unknown;
    content?: unknown;
}

export interface IReviewCommentIdDto {
    reviewId?: unknown;
    commentId?: unknown;
}

export interface IUpdateReviewCommentDto extends IReviewCommentIdDto {
    content?: unknown;
}

export interface IGetReviewCommentsDto {
    reviewId?: unknown;
    page?: unknown;
    limit?: unknown;
}

export interface ICreateReviewCommentData {
    reviewId: number;
    userId: number;
    content: string;
}

export interface IReviewCommentKey {
    id: number;
    reviewId: number;
    userId: number;
}

export interface IUpdateReviewCommentData extends IReviewCommentKey {
    content: string;
}

export interface IGetReviewCommentsQuery extends IPagination {
    reviewId: number;
}

export interface IReviewCommentListItem {
    id: number;
    content: string;
    createdAt: Date;
    updatedAt: Date;
    user: IReviewAuthor;
}
