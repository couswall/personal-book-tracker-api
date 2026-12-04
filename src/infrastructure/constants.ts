const BOOKSHELF_BOOK_NOT_FOUND = 'Bookshelf book with provided ID does not exist';

export const ERROR_MESSAGES = {
    USER: {
        LOGIN: {
            INVALID_CREDENTIALS: 'Invalid credentials',
        },
        CREATE: {
            EXISTING_USERNAME: 'User with provided username already exists',
            EXISTING_EMAIL: 'User with provided email already exists',
        },
        GET_BY_ID: {
            NO_EXISTING: 'User with the provided ID not found.',
        },
    },
    TOKEN: {
        CREATING: 'Error while creating token',
        INVALID: 'Invalid or expired token',
        NO_TOKEN: 'No token sent',
        INVALID_USER: 'Invalid token - user',
    },
    EXTERNAL_BOOKS_API: {
        INTERNAL: 'Google books API error',
    },
    BOOKSHELF: {
        CREATE_CUSTOM: {
            EXISTING: 'A booksheld with that name already exists',
        },
        GET_BOOKSHELF_BY_ID: {
            NOT_FOUND: 'Bookshelf with provided ID does not exist',
        },
        GET_BOOKSHELF_BY_USER_AND_TYPE: {
            NOT_FOUND: 'Bookshelf with provided type does not exist for this user',
        },
    },
    BOOK: {
        GET_BOOK_BY_ID: {
            NOT_FOUND: 'Book with provided ID does not exist',
        },
        CREATE: {
            EXISTING: 'A book with provided apiBookId already exists',
        },
    },
    BOOKSHELF_BOOK: {
        NOT_FOUND: BOOKSHELF_BOOK_NOT_FOUND,
        ADD_TO_BOOKSHELF: {
            ALREADY_ADDED: 'This book has already been added to a bookshelf.',
            INVALID_READING_STATUS: 'Invalid reading status ID',
        },
        UPDATE_BOOKSHELF: {
            NOT_FOUND: BOOKSHELF_BOOK_NOT_FOUND,
        },
        REMOVE_FROM_BOOKSHELF: {
            NOT_FOUND: BOOKSHELF_BOOK_NOT_FOUND,
        },
        UPDATE_READING_PROGRESS: {
            NOT_FOUND: BOOKSHELF_BOOK_NOT_FOUND,
        },
    },
    READING_CHALLENGE: {
        ALREADY_EXISTS: 'A reading challenge for this year already exists',
        NOT_FOUND: 'Reading challenge for provided year does not exist',
    },
    REVIEW: {
        ALREADY_EXISTS: 'You have already reviewed this book',
        NOT_FOUND: 'Review not found',
    },
    REVIEW_COMMENT: {
        NOT_FOUND: 'Comment not found',
    },
    READING_SESSION: {
        FINISHED_BEFORE_STARTED:
            'finishedAt cannot be earlier than the day the book was started',
    },
};

export const PRISMA_ERROR = {
    UNIQUE_VIOLATION: 'P2002',
    FOREIGN_KEY_VIOLATION: 'P2003',
    RECORD_NOT_FOUND: 'P2025',
};
