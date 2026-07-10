#!/bin/sh
set -e
echo "== MediLink backend: sincronizando esquema Prisma =="
npx prisma db push --accept-data-loss
echo "== MediLink backend: cargando datos semilla =="
npm run seed
echo "== MediLink backend: iniciando NestJS =="
npm run start
