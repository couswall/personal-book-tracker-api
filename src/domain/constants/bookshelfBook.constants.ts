export const BOOKSHELF_BOOK_DTO_ERRORS = {
    UPDATE_READING_PROGRESS: {
        PROGRESS_TYPE: {
            REQUIRED: 'progressType is required',
            INVALID: 'progressType must be either PAGE or PERCENTAGE',
        },
        IS_FINISHED: {
            BOOLEAN: 'isFinished must be a boolean',
        },
    },
    FINISHED_AT: {
        INVALID: 'finishedAt must be a date in YYYY-MM-DD format or null',
        FUTURE: 'finishedAt cannot be in the future',
    },
};

export const INVALID_OBJECT_ERROR = 'Invalid object';
