export interface Renta {
  id: string;
  cliente: string;
  servicio: string;
  fecha: string;
  estatus: 'Pendiente' | 'Confirmado' | 'Montaje' | 'Finalizado';
  monto: number;
}

export interface Servicio {
  id: string;
  nombre: string;
  descripcion: string;
  precioBase: number;
  icon: string;
}
