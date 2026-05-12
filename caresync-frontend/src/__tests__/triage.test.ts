import { classifyTriage } from '../utils/triage';

describe('classifyTriage', () => {
  it('classifies CRITICAL at >= 0.7', () => {
    expect(classifyTriage(0.7)).toBe('CRITICAL');
    expect(classifyTriage(0.95)).toBe('CRITICAL');
  });
  it('classifies MODERATE between 0.3 and < 0.7', () => {
    expect(classifyTriage(0.69)).toBe('MODERATE');
    expect(classifyTriage(0.3)).toBe('MODERATE');
  });
  it('classifies LOW below 0.3', () => {
    expect(classifyTriage(0.29)).toBe('LOW');
    expect(classifyTriage(0)).toBe('LOW');
  });
});

