import test from 'node:test';
import assert from 'node:assert/strict';
import { getCommand, getCommandList, menuText, PREFIX } from '../commands.js';

test('command registry contains unique command definitions', () => {
  const list = getCommandList();
  assert.ok(list.length >= 30);
  assert.equal(new Set(list.map(c => c.name)).size, list.length);
});

test('every registered alias resolves to a command', () => {
  for (const command of getCommandList()) {
    for (const alias of command.aliases) assert.equal(getCommand(alias), command);
  }
});

test('menu contains categories, prefix and command count', () => {
  const menu = menuText();
  assert.ok(menu.includes('ICEBACK V1'));
  assert.ok(menu.includes(PREFIX + 'menu'));
  assert.ok(menu.includes('Total commands:'));
});

test('unknown commands return undefined', () => {
  assert.equal(getCommand('this-command-does-not-exist'), undefined);
});
