/**
 * Un dato del titular (nombre, NIF, domicilio). Si todavía es un marcador «[PENDIENTE…»,
 * se pinta resaltado para que no se publique sin verlo; si ya es el dato real, sale como
 * texto normal. Lo usan el aviso legal y la política de privacidad.
 */
export function DatoTitular({ valor }: { valor: string }) {
  if (!valor.startsWith("[PENDIENTE")) return <>{valor}</>;
  return (
    <span className="rounded bg-estrato px-1.5 py-0.5 font-mono text-[0.85em] text-superficie">
      {valor}
    </span>
  );
}
