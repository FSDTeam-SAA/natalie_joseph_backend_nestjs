import { ConfigService } from '@nestjs/config';
import { createHash } from 'node:crypto';
import { TelegramAiService } from './telegram-ai.service';
import { botKeys } from './telegram-config';
import { companionVoice } from './telegram-voice';

const settings = Object.fromEntries(
  botKeys.flatMap((key) => [
    [`TELEGRAM_${key}_COMPANION_ID`, `companion-${key}`],
    [`TELEGRAM_${key}_BOT_USERNAME`, `@${key}Test`],
    [`TELEGRAM_${key}_BOT_TOKEN`, 'token'],
  ]),
);
function setup(count = 1) {
  const connection = {
    upsert: jest.fn().mockResolvedValue({}),
    updateMany: jest.fn().mockResolvedValue({ count }),
    findUnique: jest.fn().mockResolvedValue({ userId: 'u1' }),
  };
  const prisma = {
    user: {
      findUnique: jest.fn().mockResolvedValue({
        id: 'u1',
        role: 'user',
        status: 'approved',
        adultEligible: true,
      }),
    },
    companions: {
      findFirst: jest.fn().mockResolvedValue({ id: 'c', name: 'Her' }),
    },
    userSubscription: { findFirst: jest.fn().mockResolvedValue({ id: 's' }) },
    telegramConnection: connection,
  };
  const service = new TelegramAiService(
    prisma as never,
    {} as never,
    {} as never,
    { enabled: () => false } as never,
    new ConfigService(settings),
    {} as never,
  );
  return { service, connection };
}

describe('Telegram start links', () => {
  it.each(botKeys)(
    '%s: link is valid for Telegram and resolves back on /start',
    async (key) => {
      const { service, connection } = setup();
      const { telegramUrl } = await service.connect('u1', `companion-${key}`);
      expect(telegramUrl).toMatch(
        new RegExp(`^https://t\\.me/${key}Test\\?start=[A-Za-z0-9_-]{32}$`),
      );
      const code = telegramUrl.split('start=')[1];
      const reply = await service.reply('7', `/start ${code}`, 'k', key);
      expect(reply).toBe(companionVoice[key].welcome);
      expect(connection.updateMany.mock.calls[0][0].where).toMatchObject({
        companionId: `companion-${key}`,
        linkTokenHash: createHash('sha256').update(code).digest('hex'),
      });
    },
  );
  it('still accepts a link issued before this release', async () => {
    const { service } = setup();
    expect(await service.reply('7', `/start ${'a'.repeat(64)}`, 'k')).toBe(
      companionVoice.ELENA.welcome,
    );
  });
  it('explains an expired or malformed link', async () => {
    const { service, connection } = setup(0);
    expect(await service.reply('7', `/start ${'b'.repeat(32)}`, 'k')).toBe(
      companionVoice.ELENA.expired,
    );
    expect(await service.reply('7', '/start hi@there.com', 'k')).toBe(
      companionVoice.ELENA.expired,
    );
    expect(connection.updateMany).toHaveBeenCalledTimes(1);
  });
  it('greets a returning user, and never mentions a bot', async () => {
    const { service } = setup();
    expect(await service.reply('7', '/start', 'k', 'LUNA')).toBe(
      companionVoice.LUNA.welcomeBack,
    );
    expect(JSON.stringify(companionVoice)).not.toMatch(
      /\bbot|agent|telegram|connected/i,
    );
  });
});
