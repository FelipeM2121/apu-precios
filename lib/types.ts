export interface Insumo {
  tipo: string;
  descripcion: string;
  unidad: string;
  cantidad: number;
  precioUnitario: number;
  precioTotal: number;
}

export interface Partida {
  actividad: string;
  unidad: string;
  precioUnitario: number;
  observaciones: string;
  insumos: Insumo[];
}

export interface Subcapitulo {
  item: string;
  nombre: string;
  partidas: Partida[];
}

export interface Capitulo {
  item: string;
  nombre: string;
  subcapitulos: Subcapitulo[];
}

export interface Hito {
  item: string;
  nombre: string;
  capitulos: Capitulo[];
}

export interface APUData {
  hitos: Hito[];
}

export interface FlatPartida extends Partida {
  id: string;
  hitoNombre: string;
  capNombre: string;
  subNombre: string;
}
