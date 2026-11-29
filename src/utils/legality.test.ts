import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateLegality, type Answers } from './legality.ts';

const none: Answers = {
  RECREATIONAL: 'NO',
  RECREATIONAL_STORE: 'NO',
  RECREATIONAL_GROW: 'NO',
  RECREATIONAL_PUBLIC: 'NO',
  RECREATIONAL_ONSITE: 'NO',
  MEDICAL: 'NO',
  MEDICAL_STORE: 'NO',
  MEDICAL_GROW: 'NO',
};

describe('calculateLegality', () => {
  it('scores nothing legal as 0', () => {
    assert.equal(calculateLegality(none), 0);
  });

  it('scores recreational from 80, +10 store, +10 grow', () => {
    assert.equal(calculateLegality({ ...none, RECREATIONAL: 'YES' }), 80);
    assert.equal(
      calculateLegality({
        ...none,
        RECREATIONAL: 'YES',
        RECREATIONAL_STORE: 'YES',
        RECREATIONAL_GROW: 'YES',
      }),
      100
    );
  });

  it('scores medical from 30 when recreational is not yes', () => {
    assert.equal(
      calculateLegality({ ...none, MEDICAL: 'yes', MEDICAL_STORE: 'YES' }),
      40
    );
  });

  it('ignores medical extras once recreational is yes', () => {
    assert.equal(
      calculateLegality({
        ...none,
        RECREATIONAL: 'YES',
        MEDICAL: 'YES',
        MEDICAL_GROW: 'YES',
      }),
      80
    );
  });

  it('does not count public or on-site consumption', () => {
    assert.equal(
      calculateLegality({
        ...none,
        RECREATIONAL_PUBLIC: 'YES',
        RECREATIONAL_ONSITE: 'YES',
      }),
      0
    );
  });

  it('treats dates and null as not yes', () => {
    assert.equal(
      calculateLegality({ ...none, RECREATIONAL: '2027-07-01', MEDICAL: null }),
      0
    );
  });
});
