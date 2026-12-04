import {ReadingChallengeDatasource} from '@domain/datasources/readingChallenge.datasource';
import {ReadingChallengeEntity} from '@domain/entities';
import {CustomError} from '@domain/errors/custom.error';
import {
    IReadingChallengeData,
    IReadingChallengeKey,
} from '@domain/interfaces/readingChallenge.interfaces';
import {ERROR_MESSAGES, PRISMA_ERROR} from '@infrastructure/constants';
import {isPrismaError} from '@infrastructure/helpers/prisma.helpers';
import {prisma} from '@data/postgres';

const {ALREADY_EXISTS, NOT_FOUND} = ERROR_MESSAGES.READING_CHALLENGE;

export class ReadingChallengeDatasourceImpl implements ReadingChallengeDatasource {
    async create(data: IReadingChallengeData): Promise<ReadingChallengeEntity> {
        try {
            const challenge = await prisma.readingChallenge.create({data});
            return ReadingChallengeEntity.fromObject(challenge);
        } catch (error) {
            if (isPrismaError(error, PRISMA_ERROR.UNIQUE_VIOLATION))
                throw CustomError.badRequest(ALREADY_EXISTS);
            throw error;
        }
    }

    async update({
        userId,
        year,
        goal,
    }: IReadingChallengeData): Promise<ReadingChallengeEntity> {
        try {
            const challenge = await prisma.readingChallenge.update({
                where: {userId_year: {userId, year}},
                data: {goal},
            });
            return ReadingChallengeEntity.fromObject(challenge);
        } catch (error) {
            if (isPrismaError(error, PRISMA_ERROR.RECORD_NOT_FOUND))
                throw CustomError.notFound(NOT_FOUND);
            throw error;
        }
    }

    async delete({userId, year}: IReadingChallengeKey): Promise<ReadingChallengeEntity> {
        try {
            const challenge = await prisma.readingChallenge.delete({
                where: {userId_year: {userId, year}},
            });
            return ReadingChallengeEntity.fromObject(challenge);
        } catch (error) {
            if (isPrismaError(error, PRISMA_ERROR.RECORD_NOT_FOUND))
                throw CustomError.notFound(NOT_FOUND);
            throw error;
        }
    }

    async findByYear({
        userId,
        year,
    }: IReadingChallengeKey): Promise<ReadingChallengeEntity | null> {
        const challenge = await prisma.readingChallenge.findUnique({
            where: {userId_year: {userId, year}},
        });
        return challenge ? ReadingChallengeEntity.fromObject(challenge) : null;
    }

    async findAllByUser(userId: number): Promise<ReadingChallengeEntity[]> {
        const challenges = await prisma.readingChallenge.findMany({
            where: {userId},
            orderBy: {year: 'desc'},
        });
        return challenges.map((challenge) =>
            ReadingChallengeEntity.fromObject(challenge)
        );
    }
}
