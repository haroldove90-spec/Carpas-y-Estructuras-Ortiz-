export interface Cliente {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  totalRentas: number;
}

export interface Renta {
  id: string;
  clienteId: string;
  clienteNombre: string;
  servicio: string;
  fecha: string;
  estatus: 'Pendiente' | 'Confirmado' | 'Montaje' | 'Finalizado' | 'Cancelado';
  monto: number;
  notas?: string;
}

export interface Servicio {
  id: string;
  nombre: string;
  descripcion: string;
  precioBase: number;
  icon: string;
}

export interface Notificacion {
  id: string;
  mensaje: string;
  fecha: string;
  leida: boolean;
  tipo: 'nueva_renta' | 'pago' | 'alerta';
}
