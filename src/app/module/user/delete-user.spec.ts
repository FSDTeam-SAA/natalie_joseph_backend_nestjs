import { UserService } from './user.service';
import { PrismaService } from '../../../prisma/prisma.service';
import { AiApi } from '../../helper/ai/aiapi';
import { fileUpload } from '../../helper/fileUploder';
import config from '../../config';

const url = (cloud: string, path: string) =>
  `https://res.cloudinary.com/${cloud}/image/upload/v1/${path}`;

describe('One-step account deletion', () => {
  let order: string[];
  let destroy: jest.SpyInstance;
  beforeAll(() => {
    config.cloudinary.name = 'test-cloud';
  });
  beforeEach(() => {
    order = [];
    destroy = jest
      .spyOn(fileUpload, 'destroyImage')
      .mockImplementation(async () => void order.push('photo'));
  });
  afterEach(() => jest.restoreAllMocks());

  function setup(
    profileImage: string | null = url(
      'test-cloud',
      'healthcare_app/abc_1.jpg',
    ),
    payments = 0,
  ) {
    const prisma = {
      user: {
        findUnique: jest
          .fn()
          .mockResolvedValue({ profileImage, _count: { payments } }),
        delete: jest.fn(async () => void order.push('account')),
      },
    };
    const ai = { deleteUserData: jest.fn(async () => void order.push('ai')) };
    const service = new UserService(
      prisma as unknown as PrismaService,
      ai as unknown as AiApi,
    );
    return { ai, service };
  }

  it('erases AI data, then the photo, then the account', async () => {
    const { ai, service } = setup();
    await service.deleteUser('u1');
    expect(order).toEqual(['ai', 'photo', 'account']);
    expect(ai.deleteUserData).toHaveBeenCalledWith('u1');
    expect(destroy).toHaveBeenCalledWith('healthcare_app/abc_1');
  });
  it('deletes nothing when payment records exist', async () => {
    const { service } = setup(undefined, 2);
    await expect(service.deleteUser('u1')).rejects.toMatchObject({
      status: 409,
    });
    expect(order).toEqual([]);
  });
  it('keeps the account when AI deletion fails', async () => {
    const { ai, service } = setup();
    ai.deleteUserData.mockRejectedValue(new Error('AI down') as never);
    await expect(service.deleteUser('u1')).rejects.toThrow('AI down');
    expect(order).toEqual([]);
  });
  it('keeps the account when the photo cannot be deleted', async () => {
    const { service } = setup();
    destroy.mockRejectedValue(new Error('cloudinary down'));
    await expect(service.deleteUser('u1')).rejects.toThrow('cloudinary down');
    expect(order).toEqual(['ai']);
  });
  it.each([
    null,
    'https://lh3.googleusercontent.com/a.jpg',
    url('other-cloud', 'healthcare_app/a.jpg'),
    url('test-cloud', 'another_folder/a.jpg'),
  ])('never deletes an image that is not our upload: %s', async (image) => {
    const { service } = setup(image);
    await service.deleteUser('u1');
    expect(order).toEqual(['ai', 'account']);
  });
});
