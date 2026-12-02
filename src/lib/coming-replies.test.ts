import { describe, expect, it } from 'vitest';
import { comingTransitions } from './coming-replies';
const reply = { id: 'reply-1', request_id: 'request-1', donor_id: 'donor-1', response: 'coming' };
describe('Coming reply alerts', () => {
 it('does not alert for historical coming replies on opening a screen', () => {
  expect(comingTransitions(null, [reply]).coming).toEqual([]);
 });
 it('alerts for a newly received coming reply', () => {
  expect(comingTransitions(new Map(), [reply]).coming).toEqual([reply]);
 });
 it('alerts when a donor changes cannot to coming', () => {
  expect(comingTransitions(new Map([[reply.id, 'cannot']]), [reply]).coming).toEqual([reply]);
 });
 it('does not repeat a sound on refresh or arrival updates', () => {
  expect(comingTransitions(new Map([[reply.id, 'coming']]), [reply]).coming).toEqual([]);
 });
 it('does not alert for cannot or other replies', () => {
  expect(comingTransitions(new Map(), [{ ...reply, response: 'cannot' }]).coming).toEqual([]);
 });
});