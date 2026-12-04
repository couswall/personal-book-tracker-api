import {API_BOOK_ID_MAX_LENGTH} from '@domain/constants/book.constants';
import {parseString} from '@domain/dtos/shared/string.validators';
import {ParseResult} from '@domain/dtos/shared/types';

export const parseApiBookId = (apiBookId: unknown): ParseResult<string> =>
    parseString('apiBookId', apiBookId, {max: API_BOOK_ID_MAX_LENGTH});
