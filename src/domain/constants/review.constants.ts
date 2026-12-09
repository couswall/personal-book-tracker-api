import {ReviewSort} from '@domain/interfaces/review.interfaces';

export const REVIEW_RATING = {
    MIN: 1,
    MAX: 5,
    STEP: 0.5,
};

export const REVIEW_STAR_LEVELS: readonly number[] = [5, 4, 3, 2, 1];

export const REVIEW_TEXT_MAX_LENGTH = 5000;

export const REVIEW_SORTS: readonly ReviewSort[] = ['newest', 'oldest', 'most_liked'];

export const DEFAULT_REVIEW_SORT: ReviewSort = 'newest';

export const REVIEW_DTO_ERRORS = {
    NOTHING_TO_UPDATE: 'Send at least one field to update: rating or review',
};
