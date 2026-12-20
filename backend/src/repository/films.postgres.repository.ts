import { Injectable } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, QueryFailedError, Repository } from 'typeorm';
import { FilmDetailsDto, FilmDto } from '../films/dto/films.dto';
import { Film } from '../films/entities/film.entity';
import { Schedule } from '../films/entities/schedule.entity';
import { toFilmDetailsDto, toFilmDto } from '../films/films.mapper';
import { FilmsRepository, SeatBooking } from './films.repository';

class TakeSeatsConflictError extends Error {
  constructor() {
    super('Seats already taken');
  }
}

@Injectable()
export class FilmsPostgresRepository extends FilmsRepository {
  constructor(
    @InjectRepository(Film)
    private readonly films: Repository<Film>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {
    super();
  }

  async findAll(): Promise<FilmDto[]> {
    const films = await this.films.find();
    return films.map((film) => toFilmDto(film));
  }

  async findById(id: string): Promise<FilmDetailsDto | null> {
    try {
      const film = await this.films.findOne({
        where: { id },
        relations: { schedule: true },
        order: { schedule: { daytime: 'ASC' } },
      });
      return film ? toFilmDetailsDto(film) : null;
    } catch (error) {
      if (error instanceof QueryFailedError) {
        return null;
      }
      throw error;
    }
  }

  async takeSeats(bookings: SeatBooking[]): Promise<boolean> {
    try {
      await this.dataSource.transaction(async (entityManager) => {
        const schedules = entityManager.getRepository(Schedule);

        for (const booking of bookings) {
          const session = await schedules.findOne({
            where: { id: booking.sessionId, filmId: booking.filmId },
            lock: { mode: 'pessimistic_write' },
          });

          if (
            !session ||
            booking.seats.some((seat) => session.taken.includes(seat))
          ) {
            throw new TakeSeatsConflictError();
          }

          session.taken = [...session.taken, ...booking.seats];
          await schedules.save(session);
        }
      });
      return true;
    } catch (error) {
      if (error instanceof TakeSeatsConflictError) {
        return false;
      }
      throw error;
    }
  }
}
