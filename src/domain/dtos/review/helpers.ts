import {
    REVIEW_DTO_ERRORS,
    REVIEW_RATING,
    REVIEW_TEXT_MAX_LENGTH,
} from '@domain/constants/review.constants';
const {RATING, REVIEW} = REVIEW_DTO_ERRORS;

/**
 * Strict: the rating comes from the JSON body, so it must be a real number.
 * A numeric string like "4" is rejected.
 */
export const parseRating = (rating: unknown): [string?, number?] => {
    if (rating === undefined || rating === null) return [RATING.REQUIRED];

    if (
        typeof rating !== 'number' ||
        !Number.isInteger(rating) ||
        rating < REVIEW_RATING.MIN ||
        rating > REVIEW_RATING.MAX
    )
        return [RATING.INVALID];

    return [undefined, rating];
};

/**
 * The review text is optional: missing, null or blank text is saved as null.
 */
export const parseReviewText = (review?: string | null): [string?, (string | null)?] => {
    if (review === undefined || review === null) return [undefined, null];
    if (typeof review !== 'string') return [REVIEW.INVALID];

    const trimmed = review.trim();
    if (trimmed.length > REVIEW_TEXT_MAX_LENGTH) return [REVIEW.TOO_LONG];

    return [undefined, trimmed.length === 0 ? null : trimmed];
};

/**
 * For updates: a field that was not sent stays undefined ("don't change it").
 */
export const parseOptionalRating = (rating: unknown): [string?, number?] => {
    if (rating === undefined) return [undefined, undefined];
    return parseRating(rating);
};

export const parseOptionalReviewText = (
    review?: string | null
): [string?, (string | null)?] => {
    if (review === undefined) return [undefined, undefined];
    return parseReviewText(review);
};
