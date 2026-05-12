import { formatShapTop3 } from '../utils/shap';

describe('formatShapTop3', () => {
  it('returns top 3 by absolute importance', () => {
    const data = [
      { feature: 'a', importance: 0.1 },
      { feature: 'b', importance: 0.9 },
      { feature: 'c', importance: -0.5 },
      { feature: 'd', importance: 0.2 },
    ];
    const top = formatShapTop3(data);
    expect(top.map(d => d.feature)).toEqual(['b', 'c', 'd']);
  });
});

