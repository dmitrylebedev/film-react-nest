import { JsonLogger } from './json.logger';

describe('JsonLogger', () => {
  let logger: JsonLogger;

  beforeEach(() => {
    logger = new JsonLogger();
  });

  describe('formatMessage', () => {
    it('должен вернуть JSON со level, message и optionalParams', () => {
      const result = logger.formatMessage('log', 'hello', 'ctx');

      expect(JSON.parse(result)).toEqual({
        level: 'log',
        message: 'hello',
        optionalParams: ['ctx'],
      });
    });

    it('должен сериализовать объект в message', () => {
      const result = logger.formatMessage(
        'error',
        { code: 500 },
        'OrderService',
      );

      expect(JSON.parse(result)).toEqual({
        level: 'error',
        message: { code: 500 },
        optionalParams: ['OrderService'],
      });
    });
  });

  describe('методы логирования', () => {
    it('log должен писать в console.log отформатированное сообщение', () => {
      const spy = jest
        .spyOn(console, 'log')
        .mockImplementation(() => undefined);

      logger.log('ok', 'App');

      expect(spy).toHaveBeenCalledWith(
        logger.formatMessage('log', 'ok', 'App'),
      );
      spy.mockRestore();
    });

    it('error должен писать в console.error отформатированное сообщение', () => {
      const spy = jest
        .spyOn(console, 'error')
        .mockImplementation(() => undefined);

      logger.error('fail', 'trace');

      expect(spy).toHaveBeenCalledWith(
        logger.formatMessage('error', 'fail', 'trace'),
      );
      spy.mockRestore();
    });

    it('warn должен писать в console.warn отформатированное сообщение', () => {
      const spy = jest
        .spyOn(console, 'warn')
        .mockImplementation(() => undefined);

      logger.warn('careful');

      expect(spy).toHaveBeenCalledWith(logger.formatMessage('warn', 'careful'));
      spy.mockRestore();
    });
  });
});
