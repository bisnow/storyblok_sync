/**
 * Parses `@actions/core` inputs into a typed `Config`. Booleans use
 * `core.getBooleanInput`; `debug` is forced on under GitHub step-debug too.
 */
import * as core from '@actions/core';

export interface PluginOptionOverride {
  component: string;
  field: string;
  option: string;
  value: string;
}

function isPluginOptionOverride(entry: unknown): entry is PluginOptionOverride {
  if (entry === null || typeof entry !== 'object') {
    return false;
  }
  const { component, field, option, value } = entry as Partial<PluginOptionOverride>;
  return typeof component === 'string' && component.length > 0
    && typeof field === 'string' && field.length > 0
    && typeof option === 'string' && option.length > 0
    && typeof value === 'string';
}

function readPluginOptionOverrides(): PluginOptionOverride[] {
  const error = 'Input "plugin-option-overrides" must be a JSON array of objects with string component, field, option, and value keys.';
  let entries: unknown;
  try {
    entries = JSON.parse(core.getInput('plugin-option-overrides') || '[]');
  }
  catch {
    throw new Error(error);
  }
  if (!Array.isArray(entries) || !entries.every(isPluginOptionOverride)) {
    throw new Error(error);
  }
  return entries;
}

export interface Config {
  devSpaceId: number;
  prodSpaceId: number;
  region: string;
  devToken: string;
  prodToken: string;
  syncDir: string;
  pluginOptionOverrides: PluginOptionOverride[];
  dryRun: boolean;
  updateStories: boolean;
  prunePresets: boolean;
  failOnPartial: boolean;
  debug: boolean;
  clearProcessedFiles: boolean;
}

const optionalBoolean = (name: string, fallback: boolean): boolean => {
  const raw = core.getInput(name);
  if (raw === '') {
    return fallback;
  }
  return core.getBooleanInput(name);
};

const requiredNumber = (name: string): number => {
  const raw = core.getInput(name, { required: true });
  const value = Number(raw);
  if (!Number.isFinite(value)) {
    throw new Error(`Input "${name}" must be a number, received "${raw}".`);
  }
  return value;
};

export function readConfig(): Config {
  const devToken = core.getInput('dev-token', { required: true });
  const prodToken = core.getInput('prod-token', { required: true });

  return {
    devSpaceId: requiredNumber('dev-space-id'),
    prodSpaceId: requiredNumber('prod-space-id'),
    region: core.getInput('region') || 'us',
    devToken,
    prodToken,
    syncDir: core.getInput('sync-dir') || '.storyblok_sync',
    pluginOptionOverrides: readPluginOptionOverrides(),
    dryRun: optionalBoolean('dry-run', false),
    updateStories: optionalBoolean('update-stories', true),
    prunePresets: optionalBoolean('prune-presets', true),
    failOnPartial: optionalBoolean('fail-on-partial', true),
    debug: optionalBoolean('debug', false) || core.isDebug(),
    clearProcessedFiles: optionalBoolean('clear-processed-files', false),
  };
}
