export const REVIEW_RATING = {
    MIN: 1,
    MAX: 5,
};

export const REVIEW_TEXT_MAX_LENGTH = 5000;

export const REVIEW_DTO_ERRORS = {
    RATING: {
        REQUIRED: 'rating is required',
        INVALID: `rating must be a whole number (not a string) between ${REVIEW_RATING.MIN} and ${REVIEW_RATING.MAX}`,
    },
    REVIEW: {
        INVALID: 'review must be a string',
        TOO_LONG: `review must contain at most ${REVIEW_TEXT_MAX_LENGTH} characters`,
    },
    NOTHING_TO_UPDATE: 'Send at least one field to update: rating or review',
};
