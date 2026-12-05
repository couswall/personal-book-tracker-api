import {IPagination} from '@domain/interfaces/pagination.interfaces';

export interface ICreateReviewDto {
    apiBookId?: unknown;
    rating?: unknown;
    review?: unknown;
}

export interface IUpdateReviewDto {
    id?: unknown;
    rating?: unknown;
    review?: unknown;
}

export interface IReviewFromObject {
    id: number;
    bookId: number;
    userId: number;
    rating: number;
    review: string | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface IReviewKey {
    id: number;
    userId: number;
}

export interface ICreateReviewData {
    userId: number;
    bookId: number;
    rating: number;
    review: string | null;
}

export interface IUpdateReviewData extends IReviewKey {
    rating?: number;
    review?: string | null;
}

export interface IReviewIdDto {
    id?: unknown;
}

export interface IGetBookReviewsDto {
    apiBookId?: unknown;
    page?: unknown;
    limit?: unknown;
}

export interface IGetMyBookReviewDto {
    apiBookId?: unknown;
}

export interface IBookReviewKey {
    apiBookId: string;
    userId: number;
}

export interface IGetBookReviewsQuery extends IPagination {
    apiBookId: string;
    userId: number;
}

export interface IReviewAuthor {
    id: number;
    username: string;
}

export interface IReviewListRow extends IReviewFromObject {
    user: IReviewAuthor;
    _count: {likes: number; comments: number};
    likes: {id: number}[];
}

export interface IReviewListItem {
    id: number;
    rating: number;
    review: string | null;
    createdAt: Date;
    updatedAt: Date;
    user: IReviewAuthor;
    likeCount: number;
    commentCount: number;
    likedByMe: boolean;
}

export interface IReviewLikeStatus {
    likeCount: number;
    likedByMe: boolean;
}
