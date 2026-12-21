import { FilmDetailsDto, FilmDto, ScheduleDto } from './dto/films.dto';
import { Film } from './entities/film.entity';
import { Schedule } from './entities/schedule.entity';

export function toFilmDto(entity: Film): FilmDto {
  const dto = new FilmDto();
  dto.id = entity.id;
  dto.rating = entity.rating;
  dto.director = entity.director;
  dto.tags = [...(entity.tags ?? [])];
  dto.title = entity.title;
  dto.about = entity.about;
  dto.description = entity.description;
  dto.image = entity.image;
  dto.cover = entity.cover;
  return dto;
}

export function toScheduleDto(entity: Schedule): ScheduleDto {
  const dto = new ScheduleDto();
  dto.id = entity.id;
  dto.daytime = entity.daytime;
  dto.hall = entity.hall;
  dto.rows = entity.rows;
  dto.seats = entity.seats;
  dto.price = entity.price;
  dto.taken = [...(entity.taken ?? [])];
  return dto;
}

export function toFilmDetailsDto(entity: Film): FilmDetailsDto {
  const dto = Object.assign(new FilmDetailsDto(), toFilmDto(entity));
  dto.schedule = (entity.schedule ?? [])
    .map((session) => toScheduleDto(session))
    .sort((left, right) => left.daytime.localeCompare(right.daytime));
  return dto;
}
