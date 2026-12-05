import {prisma} from '@tests/setup';
import {SearchBookDto} from '@domain/dtos';
import {CustomError} from '@domain/errors/custom.error';
import {ERROR_MESSAGES} from '@infrastructure/constants';
import {searchAPIResponseObj, searchBookDtoObj} from '@tests/fixtures';
import {createBookDatasource} from '@tests/infrastructure/datasources/book.datasource.impl/setup';

describe('BookDatasourceImpl.search', () => {
    const {bookDatasourceImpl, mockHttpAdapter} = createBookDatasource();

    beforeEach(() => {
        jest.clearAllMocks();
        (prisma.book.findMany as jest.Mock).mockResolvedValue([]);
    });

    test('should return an array of books when searching successfully', async () => {
        const [, dtoResult] = SearchBookDto.create(searchBookDtoObj);
        const dto = dtoResult as SearchBookDto;
        mockHttpAdapter.get.mockResolvedValue(searchAPIResponseObj);

        const result = await bookDatasourceImpl.search(dto);

        expect(mockHttpAdapter.get).toHaveBeenCalled();
        expect(result.maxResults).toBe(dto.maxResults);
        expect(result.page).toBe(dto.page);
    });
    test('should call http.get with the correct URL and params', async () => {
        const [, dtoResult] = SearchBookDto.create(searchBookDtoObj);
        const dto = dtoResult as SearchBookDto;
        mockHttpAdapter.get.mockResolvedValue(searchAPIResponseObj);

        await bookDatasourceImpl.search(dto);

        expect(mockHttpAdapter.get).toHaveBeenCalledWith(
            expect.stringContaining('/volumes'),
            expect.objectContaining({
                params: {
                    key: expect.any(String),
                    q: dto.searchText,
                    startIndex: (dto.page - 1) * dto.maxResults,
                    printType: dto.printType,
                    maxResults: dto.maxResults,
                },
            })
        );
    });
    test('should return an empty books array when API responds with totalItems = 0', async () => {
        const [, dtoResult] = SearchBookDto.create(searchBookDtoObj);
        const dto = dtoResult as SearchBookDto;
        mockHttpAdapter.get.mockResolvedValue({
            ...searchAPIResponseObj,
            totalItems: 0,
        });

        const result = await bookDatasourceImpl.search(dto);

        expect(result).toEqual({
            page: dto.page,
            maxResults: dto.maxResults,
            books: [],
        });
    });
    test('should return an empty books array when API does not include items', async () => {
        const [, dtoResult] = SearchBookDto.create(searchBookDtoObj);
        const dto = dtoResult as SearchBookDto;
        mockHttpAdapter.get.mockResolvedValue({totalItems: undefined});

        const result = await bookDatasourceImpl.search(dto);

        expect(result).toEqual({
            page: dto.page,
            maxResults: dto.maxResults,
            books: [],
        });
    });
    test('should map API items into formatted books', async () => {
        const [, dtoResult] = SearchBookDto.create(searchBookDtoObj);
        const dto = dtoResult as SearchBookDto;
        mockHttpAdapter.get.mockResolvedValue(searchAPIResponseObj);

        const result = await bookDatasourceImpl.search(dto);

        expect(result.books[0]).toHaveProperty('id');
        expect(result.books[0]).toHaveProperty('title');
        expect(result.books[0]).toHaveProperty('authors');
        expect(result.books[0]).toHaveProperty('imageCover');
    });
    test('should fallback to thumbnail if smallThumbnail is missing', async () => {
        const [, dtoResult] = SearchBookDto.create(searchBookDtoObj);
        const dto = dtoResult as SearchBookDto;
        mockHttpAdapter.get.mockResolvedValue(searchAPIResponseObj);

        const result = await bookDatasourceImpl.search(dto);

        expect(result.books[2].imageCover).toBe(
            'https://images.example.com/learning-ts-thumb.jpg'
        );
    });
    test('should return undefined for imageCover if no imageLinks exist', async () => {
        const [, dtoResult] = SearchBookDto.create(searchBookDtoObj);
        const dto = dtoResult as SearchBookDto;
        mockHttpAdapter.get.mockResolvedValue(searchAPIResponseObj);

        const result = await bookDatasourceImpl.search(dto);

        expect(result.books[1].imageCover).toBeUndefined();
    });
    test('should throw a CustomError when http request fails', async () => {
        const [, dtoResult] = SearchBookDto.create(searchBookDtoObj);
        const dto = dtoResult as SearchBookDto;
        mockHttpAdapter.get.mockRejectedValue(new Error('Network error'));

        await expect(bookDatasourceImpl.search(dto)).rejects.toThrow(
            CustomError.internalServer(ERROR_MESSAGES.EXTERNAL_BOOKS_API.INTERNAL)
        );
    });
    test('should show the review stats of books saved locally', async () => {
        const [, dtoResult] = SearchBookDto.create(searchBookDtoObj);
        const dto = dtoResult as SearchBookDto;
        mockHttpAdapter.get.mockResolvedValue(searchAPIResponseObj);
        (prisma.book.findMany as jest.Mock).mockResolvedValue([
            {apiBookId: 'book1', averageRating: 4.5, reviewCount: 2},
        ]);

        const result = await bookDatasourceImpl.search(dto);

        expect(prisma.book.findMany).toHaveBeenCalledWith({
            where: {apiBookId: {in: ['book1', 'book2', 'book3']}, deletedAt: null},
            select: {apiBookId: true, averageRating: true, reviewCount: true},
        });
        expect(result.books[0]).toMatchObject({averageRating: 4.5, reviewCount: 2});
    });
    test('should show 0 stats instead of Google ratings for books not saved locally', async () => {
        const [, dtoResult] = SearchBookDto.create(searchBookDtoObj);
        const dto = dtoResult as SearchBookDto;
        mockHttpAdapter.get.mockResolvedValue(searchAPIResponseObj);

        const result = await bookDatasourceImpl.search(dto);

        expect(result.books[2]).toMatchObject({averageRating: 0, reviewCount: 0});
    });
    test('should not query the database when Google returns no books', async () => {
        const [, dtoResult] = SearchBookDto.create(searchBookDtoObj);
        const dto = dtoResult as SearchBookDto;
        mockHttpAdapter.get.mockResolvedValue({...searchAPIResponseObj, totalItems: 0});

        await bookDatasourceImpl.search(dto);

        expect(prisma.book.findMany).not.toHaveBeenCalled();
    });
});
