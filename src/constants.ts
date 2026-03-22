import { Renta, Servicio, Cliente, Notificacion } from './types';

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

export const INITIAL_CLIENTES: Cliente[] = [
  { id: 'c1', nombre: 'Boda Arboledas', email: 'contacto@arboledas.com', telefono: '5512345678', totalRentas: 1 },
  { id: 'c2', nombre: 'Expo Industrial QRO', email: 'logistica@expoqro.mx', telefono: '4429876543', totalRentas: 1 },
  { id: 'c3', nombre: 'XV Años Jardín', email: 'familia.garcia@gmail.com', telefono: '5566778899', totalRentas: 1 },
];

export const INITIAL_RENTAS: Renta[] = [
  {
    id: '1',
    clienteId: 'c1',
    clienteNombre: 'Boda Arboledas',
    servicio: 'Carpa Panorámica 20x30',
    fecha: '2026-03-24',
    estatus: 'Montaje',
    monto: 25000,
  },
  {
    id: '2',
    clienteId: 'c2',
    clienteNombre: 'Expo Industrial QRO',
    servicio: 'Estructura Gran Formato',
    fecha: '2026-04-10',
    estatus: 'Confirmado',
    monto: 85000,
  },
  {
    id: '3',
    clienteId: 'c3',
    clienteNombre: 'XV Años Jardín',
    servicio: 'Carpa Árabe con Iluminación',
    fecha: '2026-03-28',
    estatus: 'Pendiente',
    monto: 18000,
  },
];

export const INITIAL_NOTIFICACIONES: Notificacion[] = [
  { id: 'n1', mensaje: '¡Nueva Renta! Boda Arboledas ha solicitado una Carpa Panorámica', fecha: new Date().toISOString(), leida: false, tipo: 'nueva_renta' },
  { id: 'n2', mensaje: 'Pago confirmado: Expo Industrial QRO', fecha: '2026-03-21T15:30:00Z', leida: true, tipo: 'pago' },
  { id: 'n3', mensaje: 'Recordatorio: Montaje para XV Años Jardín inicia mañana', fecha: '2026-03-22T08:00:00Z', leida: false, tipo: 'nueva_renta' },
];
