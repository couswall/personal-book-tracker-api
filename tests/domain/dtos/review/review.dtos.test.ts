import {INVALID_OBJECT_ERROR} from '@domain/constants/bookshelfBook.constants';
import {REVIEW_DTO_ERRORS} from '@domain/constants/review.constants';
import {CreateReviewDto, ReviewIdDto, UpdateReviewDto} from '@domain/dtos';
import {VALIDATION_MESSAGES} from '@domain/dtos/shared';

describe('review DTOs', () => {
    const RATING_REQUIRED = VALIDATION_MESSAGES.required('rating');
    const RATING_NOT_A_NUMBER = VALIDATION_MESSAGES.number('rating');
    const RATING_OUT_OF_RANGE = VALIDATION_MESSAGES.numberInSteps('rating', {
        MIN: 1,
        MAX: 5,
        STEP: 0.5,
    });
    const REVIEW_TOO_LONG = VALIDATION_MESSAGES.maxLength('review', 5000);

    describe('CreateReviewDto.create()', () => {
        test('should create the dto with trimmed text', () => {
            const [error, dto] = CreateReviewDto.create({
                apiBookId: ' abc123 ',
                rating: 4,
                review: '  Great book  ',
            });

            expect(error).toBeUndefined();
            expect(dto).toBeInstanceOf(CreateReviewDto);
            expect(dto).toEqual({apiBookId: 'abc123', rating: 4, review: 'Great book'});
        });

        test('should save missing text as null', () => {
            const [error, dto] = CreateReviewDto.create({apiBookId: 'abc', rating: 5});

            expect(error).toBeUndefined();
            expect(dto).toEqual({apiBookId: 'abc', rating: 5, review: null});
        });

        test('should accept a half-star rating', () => {
            const [error, dto] = CreateReviewDto.create({apiBookId: 'abc', rating: 4.5});

            expect(error).toBeUndefined();
            expect(dto?.rating).toBe(4.5);
        });

        test('should save blank text as null', () => {
            const [, dto] = CreateReviewDto.create({
                apiBookId: 'abc',
                rating: 3,
                review: '   ',
            });

            expect(dto?.review).toBeNull();
        });

        test('should reject a missing object', () => {
            expect(CreateReviewDto.create()).toEqual([INVALID_OBJECT_ERROR]);
        });

        test('should reject a missing apiBookId', () => {
            expect(CreateReviewDto.create({rating: 3})).toEqual([
                VALIDATION_MESSAGES.required('apiBookId'),
            ]);
        });

        test('should reject a missing rating', () => {
            expect(CreateReviewDto.create({apiBookId: 'abc'})).toEqual([RATING_REQUIRED]);
        });

        test.each(['4', '0x5', 'abc', '', true, [4]])(
            'should reject the non-number rating %p',
            (rating) => {
                expect(CreateReviewDto.create({apiBookId: 'abc', rating})).toEqual([
                    RATING_NOT_A_NUMBER,
                ]);
            }
        );

        test.each([0, 0.5, 6, 4.3])('should reject the invalid rating %p', (rating) => {
            expect(CreateReviewDto.create({apiBookId: 'abc', rating})).toEqual([
                RATING_OUT_OF_RANGE,
            ]);
        });

        test('should reject text that is not a string', () => {
            expect(
                CreateReviewDto.create({apiBookId: 'abc', rating: 3, review: 123})
            ).toEqual([VALIDATION_MESSAGES.stringOrNull('review')]);
        });

        test('should reject text that is too long', () => {
            const review = 'a'.repeat(5001);

            expect(CreateReviewDto.create({apiBookId: 'abc', rating: 3, review})).toEqual(
                [REVIEW_TOO_LONG]
            );
        });
    });

    describe('UpdateReviewDto.create()', () => {
        test('should convert the id from the URL and update only the rating', () => {
            const [error, dto] = UpdateReviewDto.create({id: '7', rating: 2});

            expect(error).toBeUndefined();
            expect(dto).toBeInstanceOf(UpdateReviewDto);
            expect(dto).toEqual({id: 7, rating: 2, review: undefined});
        });

        test('should accept a half-star rating', () => {
            const [error, dto] = UpdateReviewDto.create({id: 7, rating: 3.5});

            expect(error).toBeUndefined();
            expect(dto?.rating).toBe(3.5);
        });

        test('should update only the text', () => {
            const [, dto] = UpdateReviewDto.create({id: 7, review: ' Changed my mind '});

            expect(dto).toEqual({id: 7, rating: undefined, review: 'Changed my mind'});
        });

        test('should turn null text into null so the text gets removed', () => {
            const [error, dto] = UpdateReviewDto.create({id: 7, review: null});

            expect(error).toBeUndefined();
            expect(dto?.review).toBeNull();
        });

        test('should reject a missing object', () => {
            expect(UpdateReviewDto.create()).toEqual([INVALID_OBJECT_ERROR]);
        });

        test('should reject a missing or invalid id', () => {
            expect(UpdateReviewDto.create({rating: 3})).toEqual([
                VALIDATION_MESSAGES.required('id'),
            ]);
            expect(UpdateReviewDto.create({id: 'abc', rating: 3})).toEqual([
                VALIDATION_MESSAGES.id('id'),
            ]);
        });

        test('should reject a body with nothing to update', () => {
            expect(UpdateReviewDto.create({id: 7})).toEqual([
                REVIEW_DTO_ERRORS.NOTHING_TO_UPDATE,
            ]);
        });

        test('should reject an invalid rating or text', () => {
            expect(UpdateReviewDto.create({id: 7, rating: 9})).toEqual([
                RATING_OUT_OF_RANGE,
            ]);
            expect(UpdateReviewDto.create({id: 7, rating: 2.7})).toEqual([
                RATING_OUT_OF_RANGE,
            ]);
            expect(UpdateReviewDto.create({id: 7, rating: '3'})).toEqual([
                RATING_NOT_A_NUMBER,
            ]);
            expect(UpdateReviewDto.create({id: 7, review: 'a'.repeat(5001)})).toEqual([
                REVIEW_TOO_LONG,
            ]);
        });
    });
});

describe('ReviewIdDto.create()', () => {
    test('should convert the id from the URL', () => {
        const [error, dto] = ReviewIdDto.create({id: '7'});

        expect(error).toBeUndefined();
        expect(dto).toBeInstanceOf(ReviewIdDto);
        expect(dto).toEqual({id: 7});
    });

    test('should reject a missing object', () => {
        expect(ReviewIdDto.create()).toEqual([INVALID_OBJECT_ERROR]);
    });

    test('should reject a missing or invalid id', () => {
        expect(ReviewIdDto.create({})).toEqual([VALIDATION_MESSAGES.required('id')]);
        expect(ReviewIdDto.create({id: 'abc'})).toEqual([VALIDATION_MESSAGES.id('id')]);
    });
});
