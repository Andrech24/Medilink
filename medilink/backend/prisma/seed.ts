// ============================================================
// MediLink - Datos semilla (idempotente: se puede ejecutar N veces)
// Crea los nodos, hospitales, recursos, pacientes y ambulancias
// definidos en la especificacion del proyecto.
// ============================================================
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('== MediLink seed ==');

  // ---------- Hospitales ----------
  const hnhu = await prisma.hospital.upsert({
    where: { code: 'HNHU' },
    update: {},
    create: {
      code: 'HNHU',
      name: 'Hospital Nuevo Horizonte Universitario (HNHU)',
      nodeCode: 'HOSP-UIO-HNHU',
      city: 'UIO',
    },
  });
  const hcam = await prisma.hospital.upsert({
    where: { code: 'HCAM' },
    update: {},
    create: {
      code: 'HCAM',
      name: 'Hospital Carlos Andrade Marin (HCAM)',
      nodeCode: 'HOSP-UIO-HCAM',
      city: 'UIO',
    },
  });

  // ---------- Nodos distribuidos ----------
  // Formato: [TIPO]-[CIUDAD]-[INSTANCIA]
  const nodes: Array<{ code: string; type: any; instance: string; isLeader?: boolean }> = [
    { code: 'OP911-UIO-001', type: 'OP911', instance: '001', isLeader: true }, // coordinador inicial
    { code: 'AMB-UIO-042', type: 'AMB', instance: '042' },
    { code: 'AMB-UIO-015', type: 'AMB', instance: '015' },
    { code: 'PARA-UIO-042', type: 'PARA', instance: '042' },
    { code: 'PARA-UIO-015', type: 'PARA', instance: '015' },
    { code: 'HOSP-UIO-HNHU', type: 'HOSP', instance: 'HNHU' },
    { code: 'HOSP-UIO-HCAM', type: 'HOSP', instance: 'HCAM' },
    { code: 'ESP-UIO-CARD-003', type: 'ESP', instance: 'CARD-003' },
    { code: 'ESP-UIO-TRAUMA-002', type: 'ESP', instance: 'TRAUMA-002' },
  ];
  for (const n of nodes) {
    await prisma.node.upsert({
      where: { code: n.code },
      update: {},
      create: {
        code: n.code,
        type: n.type,
        city: 'UIO',
        instance: n.instance,
        status: 'DISPONIBLE',
        isLeader: n.isLeader ?? false,
        lamportTime: 0,
      },
    });
  }

  // ---------- Recursos hospitalarios compartidos ----------
  // Formato: REC-[TIPO]-[HOSPITAL]-[ID]
  const resources: Array<{ code: string; hospitalId: string; type: any }> = [
    { code: 'REC-CAMA_UCI-HNHU-012', hospitalId: hnhu.id, type: 'CAMA_UCI' },
    { code: 'REC-CAMA_UCI-HNHU-013', hospitalId: hnhu.id, type: 'CAMA_UCI' },
    { code: 'REC-CAMA_NORMAL-HNHU-015', hospitalId: hnhu.id, type: 'CAMA_NORMAL' },
    { code: 'REC-QUIRO-HCAM-003', hospitalId: hcam.id, type: 'QUIROFANO' },
    { code: 'REC-ESP_CARD-HCAM-002', hospitalId: hcam.id, type: 'ESPECIALISTA_CARDIOLOGIA' },
    // extras para que los tableros tengan mas contenido demostrable
    { code: 'REC-CAMA_NORMAL-HCAM-001', hospitalId: hcam.id, type: 'CAMA_NORMAL' },
    { code: 'REC-ESP_TRAUMA-HNHU-001', hospitalId: hnhu.id, type: 'ESPECIALISTA_TRAUMA' },
  ];
  for (const r of resources) {
    await prisma.hospitalResource.upsert({
      where: { code: r.code },
      update: {},
      create: { code: r.code, hospitalId: r.hospitalId, type: r.type, status: 'DISPONIBLE' },
    });
  }

  // ---------- Pacientes ficticios ----------
  const patients = [
    {
      cedula: '1712345678',
      fullName: 'Maria Fernanda Lopez',
      age: 58,
      bloodType: 'O+',
      allergies: 'Penicilina',
      medicalHistory: 'Hipertension arterial, infarto previo (2023)',
    },
    {
      cedula: '1709876543',
      fullName: 'Carlos Andres Paredes',
      age: 34,
      bloodType: 'A-',
      allergies: 'Ninguna conocida',
      medicalHistory: 'Asma leve',
    },
    {
      cedula: '1722334455',
      fullName: 'Lucia Beatriz Mena',
      age: 71,
      bloodType: 'B+',
      allergies: 'AINEs',
      medicalHistory: 'Diabetes tipo 2, marcapasos',
    },
  ];
  for (const p of patients) {
    await prisma.patient.upsert({ where: { cedula: p.cedula }, update: {}, create: p });
  }

  // ---------- Ambulancias (con ubicacion simulada en Quito) ----------
  const ambulances = [
    { nodeCode: 'AMB-UIO-042', plate: 'PEM-0042', lat: -0.1807, lng: -78.4678 },
    { nodeCode: 'AMB-UIO-015', plate: 'PEM-0015', lat: -0.2102, lng: -78.4912 },
  ];
  for (const a of ambulances) {
    await prisma.ambulance.upsert({
      where: { nodeCode: a.nodeCode },
      update: {},
      create: { ...a, status: 'DISPONIBLE' },
    });
  }

  const counts = {
    nodos: await prisma.node.count(),
    hospitales: await prisma.hospital.count(),
    recursos: await prisma.hospitalResource.count(),
    pacientes: await prisma.patient.count(),
    ambulancias: await prisma.ambulance.count(),
  };
  console.log('Seed completado:', counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
