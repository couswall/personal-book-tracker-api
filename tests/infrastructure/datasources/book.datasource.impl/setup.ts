import {HttpClient} from '@config/interfaces';
import {BookDatasourceImpl} from '@infrastructure/datasources/book/book.datasource.impl';

export const createBookDatasource = () => {
    const mockHttpAdapter: jest.Mocked<HttpClient> = {
        get: jest.fn(),
    };

    const bookDatasourceImpl = new BookDatasourceImpl(mockHttpAdapter);

    return {bookDatasourceImpl, mockHttpAdapter};
};
