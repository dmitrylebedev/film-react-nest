import { FilmDetailsDto, FilmDto } from '../films/dto/films.dto';

export type SeatBooking = {
  filmId: string;
  sessionId: string;
  seats: string[];
};

export abstract class FilmsRepository {
  abstract findAll(): Promise<FilmDto[]>;

  abstract findById(id: string): Promise<FilmDetailsDto | null>;

  abstract takeSeats(bookings: SeatBooking[]): Promise<boolean>;
}
