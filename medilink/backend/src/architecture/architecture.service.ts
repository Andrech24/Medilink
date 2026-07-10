import { Injectable } from '@nestjs/common';

@Injectable()
export class ArchitectureService {
  distributedEvidence() {
    return {
      nombre: 'MediLink',
      contexto: 'Gestion de urgencias medicas en tiempo real entre 911, ambulancias, paramedicos, hospitales y especialistas.',
      ejecucionLocal: {
        objetivo: 'Permitir demostracion sin servicios cloud pagos.',
        stack: ['Docker Compose', 'NestJS API Gateway modular', 'Next.js UI', 'PostgreSQL', 'Socket.IO'],
        urls: {
          frontend: 'http://localhost:3000',
          api: 'http://localhost:4000/api/v1',
          swagger: 'http://localhost:4000/api/docs',
        },
      },
      arquitecturaObjetivo: {
        estilo: 'Microservicios event-driven desplegables en cloud/Kubernetes',
        nota: 'La entrega local empaqueta los bounded contexts en un backend NestJS modular para facilitar la ejecucion en clase; cada modulo conserva API, eventos y responsabilidad de microservicio.',
        comunicacion: ['REST sincrono para consultas inmediatas', 'WebSockets para push en tiempo real', 'Eventos distribuidos con timestamp Lamport'],
      },
      evidenciaDistribuida: [
        {
          caracteristica: 'Multiples nodos autonomos',
          implementacion: 'Tabla Node con OP911, AMB, PARA, HOSP y ESP; cada nodo mantiene estado y reloj Lamport propio.',
          dondeVer: ['/monitor', 'GET /api/v1/nodos', 'GET /api/v1/lamport/relojes'],
        },
        {
          caracteristica: 'Comunicacion entre nodos',
          implementacion: 'DistributedMessage registra mensajes MSG-[ORIGEN]-[DESTINO]-[TIPO]-[UUID] y actualiza reloj de receptor.',
          dondeVer: ['/monitor', 'GET /api/v1/mensajes'],
        },
        {
          caracteristica: 'Tiempo y orden causal',
          implementacion: 'LamportService aplica tick, envio y recepcion; DistributedEvent guarda timestamp fisico y logico.',
          dondeVer: ['/monitor', 'GET /api/v1/eventos/orden-causal'],
        },
        {
          caracteristica: 'Concurrencia y exclusion mutua',
          implementacion: 'ResourcesService arbitra solicitudes concurrentes de camas con orden total y cola WAITING.',
          dondeVer: ['/recursos', 'POST /api/v1/simulaciones/concurrencia-camas'],
        },
        {
          caracteristica: 'Tolerancia a fallos',
          implementacion: 'Modo offline del paramedico guarda signos en LocalStorage y sincroniza despues; nodos pueden caer y reelegir lider.',
          dondeVer: ['/paramedico', '/simulaciones', 'POST /api/v1/simulaciones/fallo-coordinador'],
        },
        {
          caracteristica: 'Transparencia',
          implementacion: 'El usuario ve una sola plataforma aunque internamente existan nodos, mensajes, eventos y recursos distribuidos.',
          dondeVer: ['/', '/arquitectura'],
        },
      ],
    };
  }

  microservices() {
    return [
      { nombre: 'ms-emergencias', responsabilidad: 'Crear emergencias, gestionar estados y emitir eventos iniciales.', endpoints: ['/api/v1/emergencias/crear', '/api/v1/emergencias/:id/estado'], persistencia: 'PostgreSQL: Emergency' },
      { nombre: 'ms-despacho', responsabilidad: 'Asignar ambulancia y confirmar despacho.', endpoints: ['/api/v1/emergencias/:id/asignar-ambulancia', '/api/v1/ambulancias/:id/aceptar-despacho'], persistencia: 'PostgreSQL: Ambulance + Emergency' },
      { nombre: 'ms-ambulancias', responsabilidad: 'Estado y ubicacion de unidades moviles.', endpoints: ['/api/v1/ambulancias', '/api/v1/ambulancias/:id/ubicacion'], persistencia: 'PostgreSQL: Ambulance' },
      { nombre: 'ms-pacientes', responsabilidad: 'Historial clinico, signos vitales y sincronizacion offline.', endpoints: ['/api/v1/pacientes', '/api/v1/pacientes/:id/signos-vitales'], persistencia: 'PostgreSQL: Patient + VitalSigns' },
      { nombre: 'ms-hospitales', responsabilidad: 'Hospitales, camas, quirofanos y especialistas.', endpoints: ['/api/v1/hospitales', '/api/v1/hospitales/:id/recursos'], persistencia: 'PostgreSQL: Hospital + HospitalResource' },
      { nombre: 'ms-recursos', responsabilidad: 'Exclusion mutua Ricart-Agrawala simplificada para recursos compartidos.', endpoints: ['/api/v1/recursos/solicitar', '/api/v1/recursos/:id/arbitrar', '/api/v1/recursos/:id/liberar'], persistencia: 'PostgreSQL: ResourceRequest' },
      { nombre: 'ms-observabilidad', responsabilidad: 'Eventos, mensajes, logs, orden causal y auditoria.', endpoints: ['/api/v1/eventos', '/api/v1/mensajes', '/api/v1/lamport/relojes'], persistencia: 'PostgreSQL: DistributedEvent + DistributedMessage + SystemLog' },
      { nombre: 'ms-coordinacion', responsabilidad: 'Estado de nodos, fallo de coordinador y eleccion de lider.', endpoints: ['/api/v1/nodos', '/api/v1/nodos/simular-fallo', '/api/v1/nodos/elegir-lider'], persistencia: 'PostgreSQL: Node' },
    ];
  }

  parallelism() {
    return {
      amdahl: 'El paralelismo reduce latencia solo en la fraccion paralelizable; auditoria, Lamport y transiciones de estado se mantienen secuenciales por correctitud.',
      escenarios: [
        { id: 'E1', nombre: 'Asignacion concurrente de ambulancias', patron: 'Task parallelism / evaluacion por candidatos', riesgo: 'Double-dispatch', mitigacion: 'Confirmacion atomica de estado de ambulancia antes de asignar.' },
        { id: 'E2', nombre: 'Solicitudes concurrentes de cama UCI', patron: 'Exclusion mutua Ricart-Agrawala simplificada', riesgo: 'Reserva doble de recurso critico', mitigacion: 'Orden total por Lamport + prioridad de nodo + cola WAITING.' },
        { id: 'E3', nombre: 'Actualizaciones WebSocket simultaneas', patron: 'I/O concurrente no bloqueante de Node.js', riesgo: 'Lecturas desactualizadas', mitigacion: 'Eventos versionados por timestamp Lamport.' },
        { id: 'E4', nombre: 'Sincronizacion offline del paramedico', patron: 'Batch local + replay ordenado', riesgo: 'Eventos fuera de orden al recuperar conexion', mitigacion: 'El backend asigna timestamp Lamport al sincronizar.' },
        { id: 'E5', nombre: 'Analitica y auditoria', patron: 'Data parallelism futuro', riesgo: 'Romper cadena causal', mitigacion: 'Procesar en paralelo solo lecturas; conservar orden causal para auditoria.' },
      ],
    };
  }

  compliance() {
    return [
      { requisito: 'Distribucion de nodos', estado: 'CUMPLE', evidencia: 'Node, NodeStatus, lider, panel Monitor.' },
      { requisito: 'Comunicacion REST', estado: 'CUMPLE', evidencia: 'Prefijo /api/v1 y Swagger en /api/docs.' },
      { requisito: 'Comunicacion en tiempo real', estado: 'CUMPLE', evidencia: 'Socket.IO emite emergency.updated, distributed.event.created, resource.assigned, leader.elected.' },
      { requisito: 'Relojes de Lamport', estado: 'CUMPLE', evidencia: 'LamportService tick/receiveMessage y eventos con TS logico.' },
      { requisito: 'Orden total', estado: 'CUMPLE', evidencia: 'compareByLamport ordena por TS, jerarquia de nodo y codigo.' },
      { requisito: 'Exclusion mutua', estado: 'CUMPLE', evidencia: 'Simulacion de dos ambulancias por la misma cama UCI.' },
      { requisito: 'Tolerancia a fallos', estado: 'CUMPLE', evidencia: 'Modo offline paramedico y fallo/reeleccion de lider.' },
      { requisito: 'Escalabilidad', estado: 'CUMPLE COMO ARQUITECTURA', evidencia: 'Modulos desacoplados documentados como microservicios desplegables en contenedores.' },
      { requisito: 'Ejecucion local', estado: 'CUMPLE', evidencia: 'docker compose up --build levanta frontend, backend y PostgreSQL.' },
    ];
  }
}
