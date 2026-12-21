import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import { CreateOrderDto, OrderResponseDto } from './dto/order.dto';

describe('OrderController', () => {
  let controller: OrderController;
  let orderService: jest.Mocked<OrderService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrderController],
      providers: [
        {
          provide: OrderService,
          useValue: {
            create: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get(OrderController);
    orderService = module.get(OrderService);
  });

  describe('create', () => {
    it('должен создать заказ через сервис', async () => {
      const payload: CreateOrderDto = {
        email: 'user@example.com',
        phone: '+79990001122',
        tickets: [
          {
            film: '11111111-1111-4111-8111-111111111111',
            session: '22222222-2222-4222-8222-222222222222',
            daytime: '2024-01-01T10:00:00',
            row: 1,
            seat: 2,
            price: 350,
          },
        ],
      };
      const response = new OrderResponseDto();
      response.total = 1;
      response.items = [
        {
          id: '33333333-3333-4333-8333-333333333333',
          ...payload.tickets[0],
        },
      ];
      orderService.create.mockResolvedValue(response);

      await expect(controller.create(payload)).resolves.toEqual(response);
      expect(orderService.create).toHaveBeenCalledWith(payload);
    });

    it('должен пробросить BadRequestException из сервиса', async () => {
      orderService.create.mockRejectedValue(
        new BadRequestException({ error: 'Место уже занято' }),
      );

      await expect(
        controller.create({ tickets: [] } as CreateOrderDto),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });
});
