import {REVIEW_COMMENT_MAX_LENGTH} from '@domain/constants/reviewComment.constants';
import {parseNumericParam, parseString, ParseResult} from '@domain/dtos/shared';

export const parseCommentContent = (content: unknown): ParseResult<string> =>
    parseString('content', content, {max: REVIEW_COMMENT_MAX_LENGTH});

export const parseReviewId = (reviewId: unknown): ParseResult<number> =>
    parseNumericParam('reviewId', reviewId);

export const parseCommentId = (commentId: unknown): ParseResult<number> =>
    parseNumericParam('commentId', commentId);
