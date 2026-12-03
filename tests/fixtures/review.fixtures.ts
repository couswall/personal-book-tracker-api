import {ReviewEntity} from '@domain/entities';
import {
    ICreateReviewData,
    IReviewFromObject,
    IReviewKey,
    IUpdateReviewData,
} from '@domain/interfaces/review.interfaces';

export const reviewObject: IReviewFromObject = {
    id: 1,
    bookId: 1,
    userId: 1,
    rating: 4,
    review: 'Great book',
    createdAt: new Date('2026-12-01T10:00:00Z'),
    updatedAt: new Date('2026-12-01T10:00:00Z'),
};

export const reviewEntity = ReviewEntity.fromObject(reviewObject);

export const reviewKey: IReviewKey = {id: 1, userId: 1};

export const createReviewData: ICreateReviewData = {
    userId: 1,
    bookId: 1,
    rating: 4,
    review: 'Great book',
};

export const updateReviewData: IUpdateReviewData = {...reviewKey, rating: 5};
