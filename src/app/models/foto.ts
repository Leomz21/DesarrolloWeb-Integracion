export interface Etiqueta {
  id: number;
  texto: string;
}

export interface Foto {
  id: number;
  titulo: string;
  descripcion: string | null;
  calificacion: number;
  ruta: string;
  etiquetas: Etiqueta[];
}

// Respuesta paginada que devuelve la API: { data, total, page, limit }
export interface Pagina<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

// Lo que se envía al crear una foto (las etiquetas van como texto)
export type NuevaFoto = Pick<
  Foto,
  'titulo' | 'descripcion' | 'calificacion' | 'ruta'
> & { etiquetas: string[] };
