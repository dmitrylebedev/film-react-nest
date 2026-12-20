import { FilmDetailsDto, FilmDto } from '../films/dto/films.dto';
import { toFilmDetailsDto, toFilmDto } from '../films/films.mapper';
import { FilmEntity } from '../films/schemas/film.schema';
import { FilmsRepository, SeatBooking } from './films.repository';
import { loadFilmSeed } from './films.seed';

export class FilmsMemoryRepository extends FilmsRepository {
  private readonly films: FilmEntity[] = loadFilmSeed();

  async findAll(): Promise<FilmDto[]> {
    return this.films.map((film) => toFilmDto(film));
  }

  async findById(id: string): Promise<FilmDetailsDto | null> {
    const film = this.films.find((item) => item.id === id);
    return film ? toFilmDetailsDto(film) : null;
  }

  async takeSeats(bookings: SeatBooking[]): Promise<boolean> {
    const planned = new Map<string, string[]>();

    for (const booking of bookings) {
      const film = this.films.find((item) => item.id === booking.filmId);
      const session = film?.schedule.find(
        (item) => item.id === booking.sessionId,
      );
      if (!session) {
        return false;
      }

      const nextTaken = planned.get(session.id) ?? [...session.taken];
      if (booking.seats.some((seat) => nextTaken.includes(seat))) {
        return false;
      }
      nextTaken.push(...booking.seats);
      planned.set(session.id, nextTaken);
    }

    for (const booking of bookings) {
      const film = this.films.find((item) => item.id === booking.filmId);
      const session = film?.schedule.find(
        (item) => item.id === booking.sessionId,
      );
      if (!session) {
        return false;
      }
      session.taken = planned.get(session.id) ?? session.taken;
    }

    return true;
  }
}
