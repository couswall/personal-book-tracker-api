import {REVIEW_RATING, REVIEW_TEXT_MAX_LENGTH} from '@domain/constants/review.constants';
import {parseIntInRange, parseNullableString, ParseResult} from '@domain/dtos/shared';

export const parseRating = (rating: unknown): ParseResult<number> =>
    parseIntInRange('rating', rating, REVIEW_RATING.MIN, REVIEW_RATING.MAX);

export const parseReviewText = (review: unknown): ParseResult<string | null> => {
    if (review === undefined || review === null) return [undefined, null];

    const [error, trimmed] = parseNullableString('review', review, {
        max: REVIEW_TEXT_MAX_LENGTH,
        allowBlank: true,
    });
    if (error) return [error];

    return [undefined, trimmed ? trimmed : null];
};
