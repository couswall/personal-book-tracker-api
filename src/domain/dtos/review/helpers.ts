import {
    DEFAULT_REVIEW_SORT,
    REVIEW_RATING,
    REVIEW_SORTS,
    REVIEW_TEXT_MAX_LENGTH,
} from '@domain/constants/review.constants';
import {
    parseIntInRange,
    parseNullableString,
    parseNumberInSteps,
    parseNumericParam,
    parseOneOf,
    ParseResult,
} from '@domain/dtos/shared';
import {ReviewSort} from '@domain/interfaces/review.interfaces';

export const parseRating = (rating: unknown): ParseResult<number> =>
    parseNumberInSteps('rating', rating, REVIEW_RATING);

export const parseReviewText = (review: unknown): ParseResult<string | null> => {
    if (review === undefined || review === null) return [undefined, null];

    const [error, trimmed] = parseNullableString('review', review, {
        max: REVIEW_TEXT_MAX_LENGTH,
        allowBlank: true,
    });
    if (error) return [error];

    return [undefined, trimmed ? trimmed : null];
};

export const parseRatingFilter = (rating: unknown): ParseResult<number | null> => {
    if (rating === undefined) return [undefined, null];

    const [error, parsed] = parseNumericParam('rating', rating);
    if (error) return [error];

    return parseIntInRange('rating', parsed, REVIEW_RATING.MIN, REVIEW_RATING.MAX);
};

export const parseReviewSort = (sort: unknown): ParseResult<ReviewSort> => {
    if (sort === undefined) return [undefined, DEFAULT_REVIEW_SORT];
    return parseOneOf('sort', sort, REVIEW_SORTS);
};
