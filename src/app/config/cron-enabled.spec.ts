import { cronEnabled } from './deployment';

describe('CRON_ENABLED', () => {
  it('is on by default and off only for false', () => {
    expect(cronEnabled({})).toBe(true);
    expect(cronEnabled({ CRON_ENABLED: 'true' })).toBe(true);
    expect(cronEnabled({ CRON_ENABLED: ' False ' })).toBe(false);
  });
});
