import { describe, expect, it, vi } from 'vitest';
import { SupportTicketsCreatorService } from '../../src/support-tickets/services/support-tickets.creator.service';

describe('SupportTicketsCreatorService.createTicket', () => {
  it('uses the provided tx for validation reads and create', async () => {
    const tx = {
      subscription: { findFirst: vi.fn(async () => ({ id: 'sub-1' })) },
      supportTicketCategory: { findUnique: vi.fn(async () => ({ id: 'cat-1' })) },
      supportTicket: {
        create: vi.fn(async () => ({ id: 't1', userId: 'u1', creatorId: 'c1' })),
      },
    };

    const prisma = {
      $: {
        subscription: {
          findFirst: vi.fn(async () => {
            throw new Error('global prisma should not be used inside parent tx');
          }),
        },
        supportTicketCategory: {
          findUnique: vi.fn(async () => {
            throw new Error('global prisma should not be used inside parent tx');
          }),
        },
      },
    };

    const webSockets = { sendToUsers: vi.fn(), sendToRoles: vi.fn() };
    const ticketsNotifications = { notifyOnNewTicket: vi.fn(async () => undefined) };

    const service = new SupportTicketsCreatorService(
      prisma as never,
      {} as never,
      webSockets as never,
      ticketsNotifications as never,
    );

    await service.createTicket(
      'c1',
      { userId: 'u1', title: 'Ticket', message: 'Body', categoryId: 'cat-1' } as never,
      tx as never,
    );

    expect(tx.subscription.findFirst).toHaveBeenCalledTimes(1);
    expect(tx.supportTicketCategory.findUnique).toHaveBeenCalledTimes(1);
    expect(tx.supportTicket.create).toHaveBeenCalledTimes(1);
    expect(prisma.$.subscription.findFirst).not.toHaveBeenCalled();
    expect(prisma.$.supportTicketCategory.findUnique).not.toHaveBeenCalled();
  });
});
