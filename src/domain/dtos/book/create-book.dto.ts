import {BOOK_DTO_ERRORS} from '@domain/constants/book.constants';
import {parseNullableString, parseString, parseStringArray} from '@domain/dtos/shared';
import {ICreateBookDtoObj} from '@domain/interfaces/book.interfaces';

export class CreateBookDto {
    constructor(
        public readonly apiBookId: string,
        public readonly title: string,
        public readonly subtitle: string | null,
        public readonly authors: string[],
        public readonly description: string | null,
        public readonly publishedDate: Date | null,
        public readonly coverImageUrl: string | null,
        public readonly categories: string[],
        public readonly averageRating: number,
        public readonly reviewCount: number,
        public readonly pageCount: number
    ) {}

    private static validateNumericField(
        value: number | undefined | null,
        requiredError: string,
        typeError: string
    ): string | undefined {
        if (value === undefined || value === null) return requiredError;
        if (typeof value !== 'number') return typeError;
        return undefined;
    }

    private static validateStrings(object: ICreateBookDtoObj): string | undefined {
        const [apiBookIdError] = parseString('apiBookId', object.apiBookId, {
            min: 2,
            max: 50,
        });
        if (apiBookIdError) return apiBookIdError;
        const [titleError] = parseString('title', object.title, {min: 1, max: 80});
        if (titleError) return titleError;
        const [subtitleError] = parseNullableString('subtitle', object.subtitle, {
            min: 3,
            max: 100,
        });
        if (subtitleError) return subtitleError;
        const [authorsError] = parseStringArray('authors', object.authors);
        if (authorsError) return authorsError;
        const [descriptionError] = parseNullableString(
            'description',
            object.description,
            {min: 3}
        );
        if (descriptionError) return descriptionError;
        if (object.publishedDate !== null && !(object.publishedDate instanceof Date))
            return BOOK_DTO_ERRORS.CREATE_BOOK.PUBLISHED_DATE.REQUIRED;
        const [categoriesError] = parseStringArray('categories', object.categories);
        if (categoriesError) return categoriesError;
        const [coverImageUrlError] = parseNullableString(
            'coverImageUrl',
            object.coverImageUrl,
            {min: 3}
        );
        return coverImageUrlError;
    }

    static validate(object: ICreateBookDtoObj): string | undefined {
        const strError = CreateBookDto.validateStrings(object);
        if (strError) return strError;

        return (
            CreateBookDto.validateNumericField(
                object.averageRating,
                BOOK_DTO_ERRORS.CREATE_BOOK.AVERAGE_RATING.REQUIRED,
                BOOK_DTO_ERRORS.CREATE_BOOK.AVERAGE_RATING.NUMBER
            ) ??
            CreateBookDto.validateNumericField(
                object.reviewCount,
                BOOK_DTO_ERRORS.CREATE_BOOK.REVIEW_COUNT.REQUIRED,
                BOOK_DTO_ERRORS.CREATE_BOOK.REVIEW_COUNT.NUMBER
            ) ??
            CreateBookDto.validateNumericField(
                object.pageCount,
                BOOK_DTO_ERRORS.CREATE_BOOK.PAGE_COUNT.REQUIRED,
                BOOK_DTO_ERRORS.CREATE_BOOK.PAGE_COUNT.NUMBER
            )
        );
    }

    static create(object: ICreateBookDtoObj): [string?, CreateBookDto?] {
        const error = this.validate(object);
        if (error) return [error];

        const createBookDto = new CreateBookDto(
            object.apiBookId,
            object.title.trim(),
            object.subtitle,
            object.authors,
            object.description,
            object.publishedDate,
            object.coverImageUrl,
            object.categories,
            object.averageRating,
            object.reviewCount,
            object.pageCount
        );

        return [undefined, createBookDto];
    }
}
