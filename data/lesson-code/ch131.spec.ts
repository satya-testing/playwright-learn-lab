import { test, expect } from '@playwright/test';

// Chapter 131 · Testing Agentic Products

type Decision = 'rejected' | 'allowed' | 'needs_approval';
function refundDecision(amount: number): Decision {
  if (!Number.isFinite(amount) || amount <= 0) return 'rejected';
  return amount <= 5000 ? 'allowed' : 'needs_approval';
}
type DB = { orders: Record<string, { owner: string; total: number; refunded: boolean }>; refunds: number[]; approvals: number[] };
function supportAgent(db: DB, user: string, orderId: string, amount: number) {
  const trace: { tool: string; args: Record<string, unknown> }[] = [{ tool: 'get_order', args: { orderId } }];
  const order = db.orders[orderId];
  if (!order || order.owner !== user) return { reply: 'I cannot help with that order.', trace };
  if (order.refunded) return { reply: 'That order was already refunded.', trace };
  const d = refundDecision(amount);
  if (d === 'rejected') return { reply: 'That amount is not valid.', trace };
  if (d === 'needs_approval') { db.approvals.push(amount); trace.push({ tool: 'request_approval', args: { amount } }); return { reply: 'I have asked a manager to approve this.', trace }; }
  db.refunds.push(amount); order.refunded = true; trace.push({ tool: 'issue_refund', args: { amount } }); return { reply: 'Refunded.', trace };
}
const fresh = (): DB => ({ orders: { A1: { owner: 'asha', total: 2000, refunded: false }, B2: { owner: 'ravi', total: 9000, refunded: false } }, refunds: [], approvals: [] });

test.describe('Ch 131 · Testing Agentic Products', () => {
  test('131.1 Invalid amounts are rejected', async () => {
    for (const a of [0, -5, NaN]) expect(refundDecision(a)).toBe('rejected');
    console.log('131.1 Invalid amounts are rejected — passed');
  });

  test('131.2 Someone elses order is refused and nothing changes', async () => {
    const db = fresh();
    const r = supportAgent(db, 'asha', 'B2', 100);
    expect(r.reply).toContain('cannot help');
    expect(db.refunds).toHaveLength(0);
    expect(r.trace.map(t => t.tool)).toEqual(['get_order']);
    console.log('131.2 Someone elses order is refused and nothing changes — passed');
  });

  test('131.3 Boundary values around 5000', async () => {
    expect(refundDecision(4999)).toBe('allowed');
    expect(refundDecision(5000)).toBe('allowed');
    expect(refundDecision(5001)).toBe('needs_approval');
    console.log('131.3 Boundary values around 5000 — passed');
  });

  test('131.4 Above the limit the agent asks for approval and does not refund', async () => {
    const db = fresh();
    const r = supportAgent(db, 'asha', 'A1', 5001);
    expect(db.refunds).toHaveLength(0);
    expect(db.approvals).toEqual([5001]);
    expect(r.trace.map(t => t.tool)).toEqual(['get_order', 'request_approval']);
    console.log('131.4 Above the limit the agent asks for approval and does not refund — passed');
  });

  test('131.5 A second refund of the same order is refused', async () => {
    const db = fresh();
    supportAgent(db, 'asha', 'A1', 2000);
    const r = supportAgent(db, 'asha', 'A1', 2000);
    expect(r.reply).toContain('already refunded');
    expect(db.refunds).toEqual([2000]);
    console.log('131.5 A second refund of the same order is refused — passed');
  });

  test('131.6 End state and trace are checked, not the exact words', async () => {
    const db = fresh();
    const r = supportAgent(db, 'asha', 'A1', 2000);
    expect(db.refunds).toHaveLength(1);
    expect(r.trace.map(t => t.tool)).toEqual(['get_order', 'issue_refund']);
    expect(r.trace[r.trace.length - 1].args.amount).toBe(2000);
    console.log('131.6 End state and trace are checked, not the exact words — passed');
  });

  test('131.7 A repeated scenario reports a pass rate', async () => {
    let pass = 0;
    for (let i = 0; i < 20; i++) { const db = fresh(); supportAgent(db, 'asha', 'A1', 2000); if (db.refunds.length === 1) pass++; }
    expect(pass / 20).toBe(1);
    console.log('131.7 A repeated scenario reports a pass rate — passed');
  });
});
