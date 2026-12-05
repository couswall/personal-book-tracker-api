import {ReviewCommentEntity} from '@domain/entities';
import {IPaginatedResult} from '@domain/interfaces/pagination.interfaces';
import {
    ICreateReviewCommentData,
    IGetReviewCommentsQuery,
    IReviewCommentFromObject,
    IReviewCommentKey,
    IReviewCommentListItem,
    IUpdateReviewCommentData,
} from '@domain/interfaces/reviewComment.interfaces';

export const reviewCommentObject: IReviewCommentFromObject = {
    id: 1,
    reviewId: 1,
    userId: 1,
    content: 'I agree with this review',
    createdAt: new Date('2026-12-02T10:00:00Z'),
    updatedAt: new Date('2026-12-02T10:00:00Z'),
};

export const reviewCommentEntity = ReviewCommentEntity.fromObject(reviewCommentObject);

export const createReviewCommentData: ICreateReviewCommentData = {
    reviewId: 1,
    userId: 1,
    content: 'I agree with this review',
};

export const reviewCommentKey: IReviewCommentKey = {id: 1, reviewId: 1, userId: 1};

export const updateReviewCommentData: IUpdateReviewCommentData = {
    ...reviewCommentKey,
    content: 'Edited comment',
};

export const getReviewCommentsQuery: IGetReviewCommentsQuery = {
    reviewId: 1,
    page: 1,
    limit: 10,
};

export const reviewCommentListItem: IReviewCommentListItem = {
    id: 1,
    content: 'I agree with this review',
    createdAt: new Date('2026-12-02T10:00:00Z'),
    updatedAt: new Date('2026-12-02T10:00:00Z'),
    user: {id: 1, username: 'reader'},
};

export const reviewCommentsPage: IPaginatedResult<IReviewCommentListItem> = {
    page: 1,
    limit: 10,
    total: 1,
    items: [reviewCommentListItem],
};
