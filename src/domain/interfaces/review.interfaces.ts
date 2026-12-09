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

export type ReviewSort = 'newest' | 'oldest' | 'most_liked';

export interface IGetBookReviewsDto {
    apiBookId?: unknown;
    page?: unknown;
    limit?: unknown;
    rating?: unknown;
    sort?: unknown;
}

export interface IApiBookIdDto {
    apiBookId?: unknown;
}

export interface IBookReviewKey {
    apiBookId: string;
    userId: number;
}

export interface IGetBookReviewsQuery extends IPagination {
    apiBookId: string;
    userId: number;
    rating: number | null;
    sort: ReviewSort;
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

export interface IRatingCountRow {
    rating: number;
    _count: {_all: number};
}

export interface IStarCount {
    stars: number;
    count: number;
}

export interface IReviewSummary {
    total: number;
    averageRating: number;
    breakdown: IStarCount[];
}

export interface IReviewLikeStatus {
    likeCount: number;
    likedByMe: boolean;
}
