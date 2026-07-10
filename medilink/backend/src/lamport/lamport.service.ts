import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

/**
 * Servicio de relojes de Lamport.
 * Cada Node.lamportTime representa Li.
 */
@Injectable()
export class LamportService {
  constructor(private readonly prisma: PrismaService) {}

  async getClock(nodeCode: string): Promise<number> {
    const node = await this.prisma.node.findUnique({ where: { code: nodeCode } });
    if (!node) throw new NotFoundException(`Nodo ${nodeCode} no encontrado`);
    return node.lamportTime;
  }

  /** R1: Evento local -> Li = Li + 1 */
  async tick(nodeCode: string): Promise<number> {
    const node = await this.prisma.node.findUnique({ where: { code: nodeCode } });
    if (!node) throw new NotFoundException(`Nodo ${nodeCode} no encontrado`);
    const updated = await this.prisma.node.update({
      where: { code: nodeCode },
      data: { lamportTime: { increment: 1 } },
    });
    return updated.lamportTime;
  }

  /** R3: Recepcion -> Li = max(Li, Lj) + 1 */
  async receiveMessage(destinationNodeCode: string, incomingTimestamp: number): Promise<number> {
    const node = await this.prisma.node.findUnique({ where: { code: destinationNodeCode } });
    if (!node) throw new NotFoundException(`Nodo ${destinationNodeCode} no encontrado`);
    const next = Math.max(node.lamportTime, incomingTimestamp) + 1;
    const updated = await this.prisma.node.update({
      where: { code: destinationNodeCode },
      data: { lamportTime: next },
    });
    return updated.lamportTime;
  }

  async clocks() {
    return this.prisma.node.findMany({
      select: { code: true, type: true, status: true, isLeader: true, lamportTime: true },
      orderBy: { code: 'asc' },
    });
  }
}
