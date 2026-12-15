/* Caminho onde o site é servido (mateuzzp.com/portfolio). O Next aplica o
   basePath em <Link> e nos assets do build, mas não em <img src> nem em
   arquivos de /public: use asset() para esses. */
export const BASE_PATH = '/portfolio';

export const asset = (path: string) => `${BASE_PATH}${path}`;
