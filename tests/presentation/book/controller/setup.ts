import {createMockRequest, createMockResponse} from '@tests/setup';
import {getMockHttpAdapter} from '@tests/setup/httpAdapter.mock';
import {Request, Response} from 'express';
import {HttpClient} from '@config/interfaces';
import {BookDatasourceImpl} from '@infrastructure/datasources/book/book.datasource.impl';
import {BookRepositoryImpl} from '@infrastructure/repositories/book.repository.impl';
import {BookController} from '@presentation/book/controller';

export interface IBookControllerSetup {
    bookController: BookController;
    mockHttpAdapter: jest.Mocked<HttpClient>;
    mockRequest: Partial<Request>;
    mockResponse: Partial<Response>;
}

export const createBookControllerSetup = (): IBookControllerSetup => {
    const mockHttpAdapter = getMockHttpAdapter();
    const datasource = new BookDatasourceImpl(mockHttpAdapter);
    const repository = new BookRepositoryImpl(datasource);
    const bookController = new BookController(repository);
    const mockRequest = createMockRequest();
    const mockResponse = createMockResponse();

    return {bookController, mockHttpAdapter, mockRequest, mockResponse};
};
