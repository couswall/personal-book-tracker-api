import {INVALID_OBJECT_ERROR} from '@domain/constants/bookshelfBook.constants';
import {REVIEW_DTO_ERRORS} from '@domain/constants/review.constants';
import {CreateReviewDto, UpdateReviewDto} from '@domain/dtos';

describe('review DTOs', () => {
    const {RATING, REVIEW} = REVIEW_DTO_ERRORS;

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
                'apiBookId is required',
            ]);
        });

        test('should reject a missing rating', () => {
            expect(CreateReviewDto.create({apiBookId: 'abc'})).toEqual([RATING.REQUIRED]);
        });

        test.each([0, 6, 2.5, 'abc', '4', '0x5', '', true, [4]])(
            'should reject the rating %p',
            (rating) => {
                expect(CreateReviewDto.create({apiBookId: 'abc', rating})).toEqual([
                    RATING.INVALID,
                ]);
            }
        );

        test('should reject text that is too long', () => {
            const review = 'a'.repeat(5001);

            expect(CreateReviewDto.create({apiBookId: 'abc', rating: 3, review})).toEqual(
                [REVIEW.TOO_LONG]
            );
        });
    });

    describe('UpdateReviewDto.create()', () => {
        test('should update only the rating and leave review undefined', () => {
            const [error, dto] = UpdateReviewDto.create({id: '7', rating: 2});

            expect(error).toBeUndefined();
            expect(dto).toBeInstanceOf(UpdateReviewDto);
            expect(dto).toEqual({id: 7, rating: 2, review: undefined});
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
            expect(UpdateReviewDto.create({rating: 3})).toEqual(['id is required']);
            expect(UpdateReviewDto.create({id: 'abc', rating: 3})).toEqual([
                'id must be a number',
            ]);
        });

        test('should reject a body with nothing to update', () => {
            expect(UpdateReviewDto.create({id: 7})).toEqual([
                REVIEW_DTO_ERRORS.NOTHING_TO_UPDATE,
            ]);
        });

        test('should reject an invalid rating or text', () => {
            expect(UpdateReviewDto.create({id: 7, rating: 9})).toEqual([RATING.INVALID]);
            expect(UpdateReviewDto.create({id: 7, rating: '3'})).toEqual([
                RATING.INVALID,
            ]);
            expect(UpdateReviewDto.create({id: 7, review: 'a'.repeat(5001)})).toEqual([
                REVIEW.TOO_LONG,
            ]);
        });
    });
});
