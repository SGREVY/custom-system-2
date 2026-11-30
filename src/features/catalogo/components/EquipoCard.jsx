import {definicion,formatearValor} from '../utils/catalogo.js';
function IconoEquipo({categoria}) {
  const trazos = {
    PLC: <><rect x="6" y="5" width="12" height="14" rx="2"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3"/><rect x="9" y="9" width="6" height="6" rx="1"/></>,
    Variador: <><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M6 13h3l2-5 3 8 2-5h2"/></>,
    Relevador: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M6 12h3l6-4m0 4h3M9 15h6"/><circle cx="9" cy="12" r=".5"/></>,
    Sensor: <><circle cx="12" cy="12" r="3"/><path d="M6.3 6.3a8 8 0 0 0 0 11.4m11.4-11.4a8 8 0 0 1 0 11.4M3.5 3.5a12 12 0 0 0 0 17m17-17a12 12 0 0 1 0 17"/></>,
    HMI: <><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v4m-4 0h8M6 13l4-4 3 3 4-5"/></>
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{trazos[categoria] ?? <><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12h8m-4-4v8"/></>}</svg>;
}
export function FichaAtributos({equipo}){const atributos=Object.entries(equipo.atributos??{});return atributos.length?<dl className="atributos-lista">{atributos.map(([clave,valor])=><div className="atributo-fila" key={clave}><dt>{definicion(clave,valor).etiqueta}</dt><dd>{formatearValor(clave,valor)}</dd></div>)}</dl>:<p>Sin características registradas.</p>;}
export default function EquipoCard({equipo,comparado,onComparar,onDetalle,onAgregar}){return <article className={`equipo-card ${comparado?'seleccionada':''}`}><div className="equipo-card-header"><span className="equipo-icono" aria-hidden="true"><IconoEquipo categoria={equipo.categoria}/></span><div className="equipo-etiquetas">{comparado&&<span className="seleccion-etiqueta">✓ Seleccionado</span>}<span className="equipo-categoria">{equipo.categoria}</span></div></div><h3>{equipo.modelo}</h3><p className="equipo-marca">{equipo.marca}</p><p className="equipo-codigo">{equipo.numeroParte}</p><p className="equipo-descripcion">{equipo.descripcion}</p><FichaAtributos equipo={equipo}/><div className="acciones"><button onClick={onDetalle}>Ver ficha</button><button className="primario" onClick={onAgregar}>+ Configuración</button></div><label className="check"><input type="checkbox" checked={comparado} onChange={onComparar}/> {comparado?"En comparación":"Comparar"}</label></article>;}
