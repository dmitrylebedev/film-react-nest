import { TskvLogger } from './tskv.logger';

describe('TskvLogger', () => {
  let logger: TskvLogger;

  beforeEach(() => {
    logger = new TskvLogger();
  });

  describe('formatMessage', () => {
    it('должен вернуть TSKV-запись с level и message', () => {
      const result = logger.formatMessage('log', 'hello');

      expect(result).toBe('level=log\tmessage=hello\n');
    });

    it('должен добавить optionalParams отдельным полем', () => {
      const result = logger.formatMessage('warn', 'slow', 'FilmsService');

      expect(result).toBe(
        'level=warn\tmessage=slow\toptionalParams=["FilmsService"]\n',
      );
    });

    it('должен экранировать табы и переносы в значениях', () => {
      const result = logger.formatMessage('error', 'line1\nline2\tpart');

      expect(result).toBe('level=error\tmessage=line1 line2 part\n');
      expect(result.split('\t')).toHaveLength(2);
    });
  });

  describe('методы логирования', () => {
    it('log должен писать в console.log TSKV-сообщение', () => {
      const spy = jest
        .spyOn(console, 'log')
        .mockImplementation(() => undefined);

      logger.log('ok');

      expect(spy).toHaveBeenCalledWith(logger.formatMessage('log', 'ok'));
      spy.mockRestore();
    });

    it('error должен писать в console.error TSKV-сообщение', () => {
      const spy = jest
        .spyOn(console, 'error')
        .mockImplementation(() => undefined);

      logger.error('fail', 'stack');

      expect(spy).toHaveBeenCalledWith(
        logger.formatMessage('error', 'fail', 'stack'),
      );
      spy.mockRestore();
    });
  });
});
