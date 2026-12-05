import {
    CreateReviewCommentDto,
    GetReviewCommentsDto,
    ReviewCommentIdDto,
    UpdateReviewCommentDto,
} from '@domain/dtos';
import {ReviewCommentRepository} from '@domain/repositories/reviewComment.repository';
import {
    CreateReviewComment,
    DeleteReviewComment,
    GetReviewComments,
    UpdateReviewComment,
} from '@domain/use-cases';
import {
    reviewCommentEntity,
    reviewCommentListItem,
    reviewCommentsPage,
} from '@tests/fixtures';

describe('review comment use cases', () => {
    const repository: jest.Mocked<ReviewCommentRepository> = {
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        getByReview: jest.fn(),
    };
    const userId = 1;

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('CreateReviewComment should create the comment as the authenticated user', async () => {
        repository.create.mockResolvedValue(reviewCommentListItem);

        const result = await new CreateReviewComment(repository).execute(
            new CreateReviewCommentDto(7, 'Nice review'),
            userId
        );

        expect(result).toBe(reviewCommentListItem);
        expect(repository.create).toHaveBeenCalledWith({
            reviewId: 7,
            userId,
            content: 'Nice review',
        });
    });

    test('UpdateReviewComment should pass the commentId as the id to update', async () => {
        repository.update.mockResolvedValue(reviewCommentListItem);

        const result = await new UpdateReviewComment(repository).execute(
            new UpdateReviewCommentDto(7, 3, 'Edited'),
            userId
        );

        expect(result).toBe(reviewCommentListItem);
        expect(repository.update).toHaveBeenCalledWith({
            id: 3,
            reviewId: 7,
            userId,
            content: 'Edited',
        });
    });

    test('DeleteReviewComment should pass the commentId as the id to delete', async () => {
        repository.delete.mockResolvedValue(reviewCommentEntity);

        const result = await new DeleteReviewComment(repository).execute(
            new ReviewCommentIdDto(7, 3),
            userId
        );

        expect(result).toBe(reviewCommentEntity);
        expect(repository.delete).toHaveBeenCalledWith({id: 3, reviewId: 7, userId});
    });

    test('GetReviewComments should ask for one page of the review comments', async () => {
        repository.getByReview.mockResolvedValue(reviewCommentsPage);

        const result = await new GetReviewComments(repository).execute(
            new GetReviewCommentsDto(7, 2, 5)
        );

        expect(result).toBe(reviewCommentsPage);
        expect(repository.getByReview).toHaveBeenCalledWith({
            reviewId: 7,
            page: 2,
            limit: 5,
        });
    });
});
