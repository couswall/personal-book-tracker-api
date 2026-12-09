import {ReviewEntity} from '@domain/entities';
import {IPaginatedResult} from '@domain/interfaces/pagination.interfaces';
import {
    IBookReviewKey,
    ICreateReviewData,
    IGetBookReviewsQuery,
    IReviewFromObject,
    IReviewKey,
    IReviewLikeStatus,
    IReviewListItem,
    IReviewSummary,
    IUpdateReviewData,
} from '@domain/interfaces/review.interfaces';

export const reviewObject: IReviewFromObject = {
    id: 1,
    bookId: 1,
    userId: 1,
    rating: 4.5,
    review: 'Great book',
    createdAt: new Date('2026-12-01T10:00:00Z'),
    updatedAt: new Date('2026-12-01T10:00:00Z'),
};

export const reviewEntity = ReviewEntity.fromObject(reviewObject);

export const reviewKey: IReviewKey = {id: 1, userId: 1};

export const createReviewData: ICreateReviewData = {
    userId: 1,
    bookId: 1,
    rating: 4.5,
    review: 'Great book',
};

export const updateReviewData: IUpdateReviewData = {...reviewKey, rating: 5};

export const getBookReviewsQuery: IGetBookReviewsQuery = {
    apiBookId: 'abc123',
    userId: 1,
    page: 1,
    limit: 10,
    rating: null,
    sort: 'newest',
};

export const bookReviewKey: IBookReviewKey = {apiBookId: 'abc123', userId: 1};

export const reviewListRow = {
    ...reviewObject,
    user: {id: 1, username: 'reader'},
    _count: {likes: 3, comments: 2},
    likes: [{id: 7}],
};

export const reviewListItem: IReviewListItem = {
    id: reviewObject.id,
    rating: reviewObject.rating,
    review: reviewObject.review,
    createdAt: reviewObject.createdAt,
    updatedAt: reviewObject.updatedAt,
    user: {id: 1, username: 'reader'},
    likeCount: 3,
    commentCount: 2,
    likedByMe: true,
};

export const bookReviewsPage: IPaginatedResult<IReviewListItem> = {
    page: 1,
    limit: 10,
    total: 1,
    items: [reviewListItem],
};

export const reviewSummary: IReviewSummary = {
    total: 3,
    averageRating: 4.2,
    breakdown: [
        {stars: 5, count: 1},
        {stars: 4, count: 2},
        {stars: 3, count: 0},
        {stars: 2, count: 0},
        {stars: 1, count: 0},
    ],
};

export const likedStatus: IReviewLikeStatus = {likeCount: 3, likedByMe: true};
export const unlikedStatus: IReviewLikeStatus = {likeCount: 2, likedByMe: false};

export const reviewRatingStats = (rating: number | null, count: number) => ({
    _avg: {rating},
    _count: {_all: count},
    _sum: {},
    _min: {},
    _max: {},
});

export const reviewRatingCountRow = (rating: number, count: number) => ({
    ...reviewObject,
    rating,
    _count: {_all: count},
    _avg: undefined,
    _sum: undefined,
    _min: undefined,
    _max: undefined,
});
