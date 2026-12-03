import { prisma } from './db/prisma';
import { PrismaEquipmentRepository } from './repositories/prisma-equipment.repository';
import { PrismaIncidentRepository } from './repositories/prisma-incident.repository';
import { PrismaLoanRepository } from './repositories/prisma-loan.repository';
import { PrismaRoomRepository } from './repositories/prisma-room.repository';
import { EquipmentService } from './services/equipment.service';
import { IncidentService } from './services/incident.service';
import { LoanService } from './services/loan.service';
import { RoomService } from './services/room.service';

// Punto de composición: los servicios reciben repositorios PostgreSQL (Prisma).
const loanRepository = new PrismaLoanRepository(prisma);
const roomRepository = new PrismaRoomRepository(prisma);
const equipmentRepository = new PrismaEquipmentRepository(prisma);
const incidentRepository = new PrismaIncidentRepository(prisma);

export const loanService = new LoanService(loanRepository);
export const roomService = new RoomService(roomRepository, equipmentRepository);
export const equipmentService = new EquipmentService(equipmentRepository, roomRepository);
export const incidentService = new IncidentService(incidentRepository, equipmentRepository);
