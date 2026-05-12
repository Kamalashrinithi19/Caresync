import { copyToClipboard } from '../utils/clipboard';

Object.assign(navigator, {
  clipboard: {
    writeText: jest.fn().mockResolvedValue(undefined),
  },
});

describe('copyToClipboard', () => {
  it('writes text to clipboard', async () => {
    await copyToClipboard('ABC123');
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('ABC123');
  });
});

