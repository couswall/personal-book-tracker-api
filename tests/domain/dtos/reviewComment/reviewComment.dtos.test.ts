import {INVALID_OBJECT_ERROR} from '@domain/constants/bookshelfBook.constants';
import {
    CreateReviewCommentDto,
    GetReviewCommentsDto,
    ReviewCommentIdDto,
    UpdateReviewCommentDto,
} from '@domain/dtos';
import {VALIDATION_MESSAGES} from '@domain/dtos/shared';

describe('review comment DTOs', () => {
    const CONTENT_REQUIRED = VALIDATION_MESSAGES.required('content');
    const CONTENT_BLANK = VALIDATION_MESSAGES.blank('content');
    const CONTENT_TOO_LONG = VALIDATION_MESSAGES.maxLength('content', 1000);
    const REVIEW_ID_NOT_A_NUMBER = 'reviewId must be a positive whole number';
    const COMMENT_ID_NOT_A_NUMBER = 'commentId must be a positive whole number';

    describe('CreateReviewCommentDto.create()', () => {
        test('should convert the reviewId param and trim the content', () => {
            const [error, dto] = CreateReviewCommentDto.create({
                reviewId: '7',
                content: '  Nice review  ',
            });

            expect(error).toBeUndefined();
            expect(dto).toBeInstanceOf(CreateReviewCommentDto);
            expect(dto).toEqual({reviewId: 7, content: 'Nice review'});
        });

        test('should return an error when reviewId is not a number', () => {
            expect(
                CreateReviewCommentDto.create({reviewId: 'abc', content: 'Hi'})
            ).toEqual([REVIEW_ID_NOT_A_NUMBER]);
        });

        test('should return an error when content is missing', () => {
            expect(CreateReviewCommentDto.create({reviewId: '7'})).toEqual([
                CONTENT_REQUIRED,
            ]);
        });

        test('should return an error when content is only spaces', () => {
            expect(
                CreateReviewCommentDto.create({reviewId: '7', content: '   '})
            ).toEqual([CONTENT_BLANK]);
        });

        test('should return an error when content is longer than 1000 characters', () => {
            expect(
                CreateReviewCommentDto.create({reviewId: '7', content: 'a'.repeat(1001)})
            ).toEqual([CONTENT_TOO_LONG]);
        });

        test('should return an error when no object is sent', () => {
            expect(CreateReviewCommentDto.create()).toEqual([INVALID_OBJECT_ERROR]);
        });
    });

    describe('ReviewCommentIdDto.create()', () => {
        test('should convert both id params', () => {
            const [error, dto] = ReviewCommentIdDto.create({
                reviewId: '7',
                commentId: '3',
            });

            expect(error).toBeUndefined();
            expect(dto).toBeInstanceOf(ReviewCommentIdDto);
            expect(dto).toEqual({reviewId: 7, commentId: 3});
        });

        test('should return an error when commentId is not a number', () => {
            expect(ReviewCommentIdDto.create({reviewId: '7', commentId: 'x'})).toEqual([
                COMMENT_ID_NOT_A_NUMBER,
            ]);
        });

        test('should return an error when no object is sent', () => {
            expect(ReviewCommentIdDto.create()).toEqual([INVALID_OBJECT_ERROR]);
        });
    });

    describe('UpdateReviewCommentDto.create()', () => {
        test('should create the dto with both ids and trimmed content', () => {
            const [error, dto] = UpdateReviewCommentDto.create({
                reviewId: '7',
                commentId: '3',
                content: ' Edited ',
            });

            expect(error).toBeUndefined();
            expect(dto).toBeInstanceOf(UpdateReviewCommentDto);
            expect(dto).toEqual({reviewId: 7, commentId: 3, content: 'Edited'});
        });

        test('should return the id error before checking content', () => {
            expect(UpdateReviewCommentDto.create({reviewId: 'abc'})).toEqual([
                REVIEW_ID_NOT_A_NUMBER,
            ]);
        });

        test('should return an error when content is missing', () => {
            expect(
                UpdateReviewCommentDto.create({reviewId: '7', commentId: '3'})
            ).toEqual([CONTENT_REQUIRED]);
        });

        test('should return an error when no object is sent', () => {
            expect(UpdateReviewCommentDto.create()).toEqual([INVALID_OBJECT_ERROR]);
        });
    });

    describe('GetReviewCommentsDto.create()', () => {
        test('should create the dto with default pagination', () => {
            const [error, dto] = GetReviewCommentsDto.create({reviewId: '7'});

            expect(error).toBeUndefined();
            expect(dto).toBeInstanceOf(GetReviewCommentsDto);
            expect(dto).toEqual({reviewId: 7, page: 1, limit: 10});
        });

        test('should convert page and limit from the query string', () => {
            const [, dto] = GetReviewCommentsDto.create({
                reviewId: '7',
                page: '2',
                limit: '5',
            });

            expect(dto).toEqual({reviewId: 7, page: 2, limit: 5});
        });

        test('should return the pagination error', () => {
            expect(GetReviewCommentsDto.create({reviewId: '7', page: '0'})).toEqual([
                VALIDATION_MESSAGES.intInRange('page', 1, Number.MAX_SAFE_INTEGER),
            ]);
        });

        test('should return an error when reviewId is not a number', () => {
            expect(GetReviewCommentsDto.create({reviewId: 'abc'})).toEqual([
                REVIEW_ID_NOT_A_NUMBER,
            ]);
        });

        test('should return an error when no object is sent', () => {
            expect(GetReviewCommentsDto.create()).toEqual([INVALID_OBJECT_ERROR]);
        });
    });
});
