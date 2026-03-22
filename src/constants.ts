import { Renta, Servicio } from './types';

export const SERVICIOS: Servicio[] = [
  {
    id: 'lujo',
    nombre: 'Carpas de Lujo',
    descripcion: 'Diseños tipo árabe o panorámicos con iluminación integrada para bodas y XV años.',
    precioBase: 15000,
    icon: 'Tent',
  },
  {
    id: 'industrial',
    nombre: 'Estructuras Industriales',
    descripcion: 'Coberturas de gran formato para bodegas temporales, ferias y eventos masivos.',
    precioBase: 45000,
    icon: 'Warehouse',
  },
  {
    id: 'complementos',
    nombre: 'Complementos Pro',
    descripcion: 'Pisos de madera, encortinados, iluminación robótica y climatización.',
    precioBase: 5000,
    icon: 'Lightbulb',
  },
];

export const INITIAL_RENTAS: Renta[] = [
  {
    id: '1',
    cliente: 'Boda Arboledas',
    servicio: 'Carpa Panorámica 20x30',
    fecha: '2026-03-24',
    estatus: 'Montaje',
    monto: 25000,
  },
  {
    id: '2',
    cliente: 'Expo Industrial QRO',
    servicio: 'Estructura Gran Formato',
    fecha: '2026-04-10',
    estatus: 'Confirmado',
    monto: 85000,
  },
  {
    id: '3',
    cliente: 'XV Años Jardín',
    servicio: 'Carpa Árabe con Iluminación',
    fecha: '2026-03-28',
    estatus: 'Pendiente',
    monto: 18000,
  },
];
