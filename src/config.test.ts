import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readConfig } from './config';

const input = 'INPUT_PLUGIN-OPTION-OVERRIDES';

describe('plugin option override input', () => {
  beforeEach(() => {
    vi.stubEnv('INPUT_DEV-SPACE-ID', '10');
    vi.stubEnv('INPUT_PROD-SPACE-ID', '20');
    vi.stubEnv('INPUT_DEV-TOKEN', 'test-dev');
    vi.stubEnv('INPUT_PROD-TOKEN', 'test-prod');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('defaults to no overrides', () => {
    vi.stubEnv(input, '');
    expect(readConfig().pluginOptionOverrides).toEqual([]);
  });

  it('reads destination values keyed by component, field, and option', () => {
    const override = { component: 'email_poll', field: 'poll', option: 'grandCentralUrl', value: 'https://grandcentral.example.com' };
    vi.stubEnv(input, JSON.stringify([override]));
    expect(readConfig().pluginOptionOverrides).toEqual([override]);
  });

  it.each(['{', '[{"component":"email_poll"}]'])('rejects invalid input %s', (value) => {
    vi.stubEnv(input, value);
    expect(() => readConfig()).toThrow('Input "plugin-option-overrides"');
  });
});
