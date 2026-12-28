import test from 'node:test';
import assert from 'node:assert/strict';
import { route } from '../../skills/game-graphics-director/scripts/plan.mjs';
import cases from './prompts.json' with { type: 'json' };
for (const [expected, texts] of Object.entries(cases))
  for (const text of texts)
    test('local route ' + expected + ' · ' + text, () => assert.equal(route(text), expected));
