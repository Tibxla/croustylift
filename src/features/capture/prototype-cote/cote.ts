// PROTOTYPE (à retirer au choix de l'utilisateur) : la forme du sélecteur
// Gauche · Droite, lue depuis `?cote=U1|U2` (SideSelectorProto.tsx).
export type CoteVariant = 'U1' | 'U2';

function read(): CoteVariant | null {
  if (typeof window === 'undefined') return null;
  const v = new URLSearchParams(window.location.search).get('cote');
  return v === 'U1' || v === 'U2' ? v : null;
}

/** Lu une fois au chargement : une navigation interne ne le perd pas. */
export const PROTO_COTE: CoteVariant | null = read();
