// Corte de publicação: com PUBLIC_SO_CONFERIDOS=true, o build deixa de fora todo conteúdo marcado
// `rascunho: true` (empreendimentos, bairros, guia) e as listas que ficariam vazias.
// Assim o site vai ao ar só com o que foi conferido; cada item entra ao trocar para `rascunho: false`.
export const soConferidos = import.meta.env.PUBLIC_SO_CONFERIDOS === 'true';

export function visiveis<T extends { data: { rascunho: boolean } }>(lista: T[]): T[] {
  return soConferidos ? lista.filter((i) => !i.data.rascunho) : lista;
}
