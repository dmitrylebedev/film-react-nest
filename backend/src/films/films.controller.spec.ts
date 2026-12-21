import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { FilmsController } from './films.controller';
import { FilmsService } from './films.service';
import { FilmsResponseDto, ScheduleResponseDto } from './dto/films.dto';

describe('FilmsController', () => {
  let controller: FilmsController;
  let filmsService: jest.Mocked<FilmsService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FilmsController],
      providers: [
        {
          provide: FilmsService,
          useValue: {
            findAll: jest.fn(),
            findSchedule: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get(FilmsController);
    filmsService = module.get(FilmsService);
  });

  describe('findAll', () => {
    it('должен вернуть список фильмов из сервиса', async () => {
      const response = new FilmsResponseDto();
      response.total = 1;
      response.items = [
        {
          id: '11111111-1111-4111-8111-111111111111',
          rating: 8,
          director: 'Director',
          tags: ['drama'],
          title: 'Film',
          about: 'About',
          description: 'Description',
          image: '/image.jpg',
          cover: '/cover.jpg',
        },
      ];
      filmsService.findAll.mockResolvedValue(response);

      await expect(controller.findAll()).resolves.toEqual(response);
      expect(filmsService.findAll).toHaveBeenCalledTimes(1);
    });
  });

  describe('findSchedule', () => {
    it('должен вернуть расписание фильма по id', async () => {
      const filmId = '11111111-1111-4111-8111-111111111111';
      const response = new ScheduleResponseDto();
      response.total = 1;
      response.items = [
        {
          id: '22222222-2222-4222-8222-222222222222',
          daytime: '2024-01-01T10:00:00',
          hall: 1,
          rows: 5,
          seats: 10,
          price: 350,
          taken: [],
        },
      ];
      filmsService.findSchedule.mockResolvedValue(response);

      await expect(controller.findSchedule(filmId)).resolves.toEqual(response);
      expect(filmsService.findSchedule).toHaveBeenCalledWith(filmId);
    });

    it('должен пробросить NotFoundException из сервиса', async () => {
      const filmId = '11111111-1111-4111-8111-111111111111';
      filmsService.findSchedule.mockRejectedValue(
        new NotFoundException({ error: 'Фильм не найден' }),
      );

      await expect(controller.findSchedule(filmId)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });
});
