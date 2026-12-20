import { Inject, Injectable, OnModuleDestroy } from '@nestjs/common';
import {
  Model,
  model,
  models,
  connect,
  connection,
  disconnect,
} from 'mongoose';
import { AppConfig } from '../app.config.provider';
import { FilmDetailsDto, FilmDto } from '../films/dto/films.dto';
import { toFilmDetailsDto, toFilmDto } from '../films/films.mapper';
import { FilmEntity, FilmSchema } from '../films/schemas/film.schema';
import { FilmsRepository, SeatBooking } from './films.repository';
import { loadFilmSeed } from './films.seed';

const FILM_MODEL = 'Film';

class TakeSeatsConflictError extends Error {
  constructor() {
    super('Seats already taken');
  }
}

@Injectable()
export class FilmsMongoRepository
  extends FilmsRepository
  implements OnModuleDestroy
{
  private filmModel: Model<FilmEntity>;
  private readonly ready: Promise<void>;

  constructor(@Inject('CONFIG') private readonly config: AppConfig) {
    super();
    this.ready = this.connect();
  }

  async findAll(): Promise<FilmDto[]> {
    await this.ready;
    const films = await this.filmModel.find().lean<FilmEntity[]>().exec();
    return films.map((film) => toFilmDto(film));
  }

  async findById(id: string): Promise<FilmDetailsDto | null> {
    await this.ready;
    const film = await this.filmModel.findOne({ id }).lean<FilmEntity>().exec();
    return film ? toFilmDetailsDto(film) : null;
  }

  async takeSeats(bookings: SeatBooking[]): Promise<boolean> {
    await this.ready;
    const session = await this.filmModel.db.startSession();
    session.startTransaction();

    try {
      for (const booking of bookings) {
        const result = await this.filmModel.updateOne(
          {
            id: booking.filmId,
            schedule: {
              $elemMatch: {
                id: booking.sessionId,
                taken: { $nin: booking.seats },
              },
            },
          },
          {
            $addToSet: {
              'schedule.$.taken': { $each: booking.seats },
            },
          },
          { session },
        );

        if (result.modifiedCount !== 1) {
          throw new TakeSeatsConflictError();
        }
      }

      await session.commitTransaction();
      return true;
    } catch (error) {
      await session.abortTransaction();
      if (error instanceof TakeSeatsConflictError) {
        return false;
      }
      throw error;
    } finally {
      session.endSession();
    }
  }

  async onModuleDestroy() {
    if (connection.readyState !== 0) {
      await disconnect();
    }
  }

  private async connect() {
    if (!this.config.database.url) {
      throw new Error('DATABASE_URL is not set');
    }
    if (connection.readyState === 0) {
      await connect(this.config.database.url);
    }
    this.filmModel =
      (models[FILM_MODEL] as Model<FilmEntity>) ??
      model<FilmEntity>(FILM_MODEL, FilmSchema, 'films');
    await this.seedIfEmpty();
  }

  private async seedIfEmpty() {
    const count = await this.filmModel.countDocuments();
    if (count > 0) {
      return;
    }
    await this.filmModel.insertMany(loadFilmSeed());
  }
}
