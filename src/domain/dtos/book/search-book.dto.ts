import {BOOK_DTO_ERRORS} from '@domain/constants/book.constants';
import {INVALID_OBJECT_ERROR} from '@domain/constants/bookshelfBook.constants';
import {optional, parseNumericParam, parseString} from '@domain/dtos/shared';
import {ISearchBookDto, PrintTypeEnum} from '@domain/interfaces/book.interfaces';

export class SearchBookDto {
    constructor(
        public readonly searchText: string,
        public readonly page: number = 1,
        public readonly printType: PrintTypeEnum = PrintTypeEnum.Books,
        public readonly maxResults: number = 10
    ) {}

    static create(object: ISearchBookDto | undefined): [string?, SearchBookDto?] {
        if (!object) return [INVALID_OBJECT_ERROR];
        const {printType} = object;

        const [searchTextError, searchText = ''] = parseString(
            'searchText',
            object.searchText,
            {min: 1, max: 50}
        );
        if (searchTextError) return [searchTextError];

        // A null page/maxResults means "use the default".
        const [pageError, page] = optional(object.page ?? undefined, (value) =>
            parseNumericParam('page', value)
        );
        if (pageError) return [pageError];

        if (printType && !Object.values(PrintTypeEnum).includes(printType))
            return [BOOK_DTO_ERRORS.SEARCH_BOOK.PRINT_TYPE.TYPE];

        const [maxResultError, maxResults] = optional(
            object.maxResults ?? undefined,
            (value) => parseNumericParam('maxResults', value)
        );
        if (maxResultError) return [maxResultError];

        return [undefined, new SearchBookDto(searchText, page, printType, maxResults)];
    }
}
