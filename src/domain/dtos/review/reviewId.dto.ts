import {INVALID_OBJECT_ERROR} from '@domain/constants/bookshelfBook.constants';
import {parseNumericParam} from '@domain/dtos/shared';
import {IReviewIdDto} from '@domain/interfaces/review.interfaces';

/** The review id from the URL (/api/review/:id), so "7" is converted to 7. */
export class ReviewIdDto {
    constructor(public readonly id: number) {}

    static create(object?: IReviewIdDto): [string?, ReviewIdDto?] {
        if (!object) return [INVALID_OBJECT_ERROR];

        const [idError, id = 0] = parseNumericParam('id', object.id);
        if (idError) return [idError];

        return [undefined, new ReviewIdDto(id)];
    }
}
