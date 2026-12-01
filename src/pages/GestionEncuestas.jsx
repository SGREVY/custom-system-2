
import { useEffect, useState } from "react";

const API = "https://custom-backend-cxj5.onrender.com";

function GestionEncuestas({ usuario }) {
    const [encuestas, setEncuestas] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState("");

    const [titulo, setTitulo] = useState("");
    const [descripcion, setDescripcion] = useState("");
    const [minimo, setMinimo] = useState(5);

    const [preguntas, setPreguntas] = useState([]);
    const [encuestaActual, setEncuestaActual] = useState(null);
    const [guardando, setGuardando] = useState(false);

    async function cargarEncuestas() {
        try {
            setCargando(true);

            const response = await fetch(
                `${API}/api/encuestas/rh?usuarioId=${usuario.id}`
            );

            if (!response.ok) {
                throw new Error("No se pudieron cargar las encuestas.");
            }

            const data = await response.json();
            setEncuestas(data);

        } catch (err) {
            setError(err.message);
        } finally {
            setCargando(false);
        }
    }

    useEffect(() => {
        cargarEncuestas();
    }, [usuario.id]);

    function nuevaEncuesta() {
        setEncuestaActual(null);
        setTitulo("");
        setDescripcion("");
        setMinimo(5);
        setPreguntas([]);
        setMensaje("");
        setError("");
    }

    function agregarPregunta() {
        setPreguntas([
            ...preguntas,
            {
                texto: "",
                obligatoria: true,
                opciones: ["", ""]
            }
        ]);
    }

    function actualizarPregunta(index, campo, valor) {
        const copia = [...preguntas];
        copia[index][campo] = valor;
        setPreguntas(copia);
    }

    function actualizarOpcion(indexPregunta, indexOpcion, valor) {
        const copia = [...preguntas];
        copia[indexPregunta].opciones[indexOpcion] = valor;
        setPreguntas(copia);
    }

    function agregarOpcion(indexPregunta) {
        const copia = [...preguntas];
        copia[indexPregunta].opciones.push("");
        setPreguntas(copia);
    }

    function eliminarOpcion(indexPregunta, indexOpcion) {
        const copia = [...preguntas];

        if (copia[indexPregunta].opciones.length <= 2) {
            setError("Cada pregunta necesita al menos dos opciones.");
            return;
        }

        copia[indexPregunta].opciones.splice(indexOpcion, 1);
        setPreguntas(copia);
        setError("");
    }

    function eliminarPregunta(index) {
        const copia = [...preguntas];
        copia.splice(index, 1);
        setPreguntas(copia);
    }

    async function guardarEncuesta() {
        setMensaje("");
        setError("");

        if (!titulo.trim()) {
            setError("Escribe el título de la encuesta.");
            return;
        }

        if (preguntas.length === 0) {
            setError("Agrega al menos una pregunta.");
            return;
        }

        for (const pregunta of preguntas) {
            if (!pregunta.texto.trim()) {
                setError("Todas las preguntas necesitan un texto.");
                return;
            }

            const opcionesLimpias = pregunta.opciones
                .map(o => o.trim())
                .filter(Boolean);

            if (new Set(opcionesLimpias.map(o => o.toLowerCase())).size < 2) {
                setError("Cada pregunta necesita al menos dos opciones diferentes.");
                return;
            }
        }

        setGuardando(true);

        try {
            let id = encuestaActual;

            // Crear encuesta si todavía no existe.
            if (!id) {
                const response = await fetch(
                    `${API}/api/encuestas?usuarioId=${usuario.id}`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            titulo,
                            descripcion,
                            minimoRespuestas: Number(minimo)
                        })
                    }
                );

                if (!response.ok) {
                    throw new Error("No se pudo crear la encuesta.");
                }

                const data = await response.json();
                id = data.id;
                setEncuestaActual(id);
            }

            // Guardar preguntas.
            for (const pregunta of preguntas) {
                const response = await fetch(
                    `${API}/api/encuestas/${id}/preguntas?usuarioId=${usuario.id}`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            texto: pregunta.texto,
                            obligatoria: pregunta.obligatoria,
                            opciones: pregunta.opciones
                                .map(o => o.trim())
                                .filter(Boolean)
                        })
                    }
                );

                if (!response.ok) {
                    throw new Error("No se pudo guardar una de las preguntas.");
                }
            }

            setMensaje("Encuesta guardada correctamente.");
            await cargarEncuestas();

        } catch (err) {
            setError(err.message);
        } finally {
            setGuardando(false);
        }
    }

    async function cambiarEstado(id, accion) {
        setError("");
        setMensaje("");

        try {
            const response = await fetch(
                `${API}/api/encuestas/${id}/${accion}?usuarioId=${usuario.id}`,
                {
                    method: "PUT"
                }
            );

            if (!response.ok) {
                const detalle = await response.text();
                throw new Error(detalle || "No se pudo actualizar la encuesta.");
            }

            setMensaje(
                accion === "publicar"
                    ? "Encuesta publicada correctamente."
                    : "Encuesta cerrada correctamente."
            );

            await cargarEncuestas();

        } catch (err) {
            setError(err.message);
        }
    }

    return (
        <div style={{ maxWidth: "950px", margin: "auto" }}>

            <h1>Encuestas de clima laboral</h1>
            <p>Administración de encuestas de Recursos Humanos.</p>

            {mensaje && (
                <p style={{ color: "green" }}>{mensaje}</p>
            )}

            {error && (
                <p style={{ color: "red" }}>{error}</p>
            )}

            <button onClick={nuevaEncuesta}>
                + Nueva encuesta
            </button>

            <hr />

            <h2>Mis encuestas</h2>

            {cargando ? (
                <p>Cargando encuestas...</p>
            ) : encuestas.length === 0 ? (
                <p>Todavía no hay encuestas.</p>
            ) : (
                encuestas.map(encuesta => (
                    <div
                        key={encuesta.id}
                        style={{
                            border: "1px solid #ccc",
                            borderRadius: "10px",
                            padding: "16px",
                            marginBottom: "12px"
                        }}
                    >
                        <h3>{encuesta.titulo}</h3>
                        <p>{encuesta.descripcion}</p>
                        <p>Estado: <strong>{encuesta.estado}</strong></p>
                        <p>Preguntas: {encuesta.totalPreguntas}</p>
                        <p>Participantes: {encuesta.totalParticipantes}</p>

                        {encuesta.estado === "BORRADOR" && (
                            <button
                                onClick={() => {
                                    setError(
                                        "La edición de borradores existentes se integrará en el siguiente ajuste. Por ahora puedes crear uno nuevo."
                                    );
                                }}
                            >
                                Editar próximamente
                            </button>
                        )}

                        {encuesta.estado === "BORRADOR" && (
                            <button
                                onClick={() => cambiarEstado(encuesta.id, "publicar")}
                            >
                                Publicar
                            </button>
                        )}

                        {encuesta.estado === "PUBLICADA" && (
                            <button
                                onClick={() => cambiarEstado(encuesta.id, "cerrar")}
                            >
                                Cerrar encuesta
                            </button>
                        )}
                    </div>
                ))
            )}

            <hr />

            <h2>{encuestaActual ? "Continuar encuesta" : "Crear encuesta"}</h2>

            <div style={{ display: "grid", gap: "12px" }}>

                <label>Título</label>
                <input
                    value={titulo}
                    onChange={e => setTitulo(e.target.value)}
                    placeholder="Ej. Clima laboral 2026"
                />

                <label>Descripción</label>
                <textarea
                    value={descripcion}
                    onChange={e => setDescripcion(e.target.value)}
                    placeholder="Describe el objetivo de la encuesta."
                />

                <label>Mínimo de respuestas para mostrar resultados</label>
                <input
                    type="number"
                    min="1"
                    value={minimo}
                    onChange={e => setMinimo(e.target.value)}
                />

                <h3>Preguntas</h3>

                {preguntas.map((pregunta, index) => (
                    <div
                        key={index}
                        style={{
                            border: "1px solid #ccc",
                            borderRadius: "10px",
                            padding: "15px"
                        }}
                    >
                        <h4>Pregunta {index + 1}</h4>

                        <input
                            style={{ width: "100%" }}
                            value={pregunta.texto}
                            onChange={e =>
                                actualizarPregunta(index, "texto", e.target.value)
                            }
                            placeholder="Escribe tu pregunta"
                        />

                        <label style={{ display: "block", marginTop: "10px" }}>
                            <input
                                type="checkbox"
                                checked={pregunta.obligatoria}
                                onChange={e =>
                                    actualizarPregunta(
                                        index,
                                        "obligatoria",
                                        e.target.checked
                                    )
                                }
                            />
                            Pregunta obligatoria
                        </label>

                        <h4>Opciones de respuesta</h4>

                        {pregunta.opciones.map((opcion, i) => (
                            <div
                                key={i}
                                style={{
                                    display: "flex",
                                    gap: "8px",
                                    marginBottom: "8px"
                                }}
                            >
                                <input
                                    style={{ flex: 1 }}
                                    value={opcion}
                                    onChange={e =>
                                        actualizarOpcion(index, i, e.target.value)
                                    }
                                    placeholder={`Opción ${i + 1}`}
                                />

                                <button
                                    type="button"
                                    onClick={() => eliminarOpcion(index, i)}
                                >
                                    Quitar
                                </button>
                            </div>
                        ))}

                        <button
                            type="button"
                            onClick={() => agregarOpcion(index)}
                        >
                            + Agregar opción
                        </button>

                        <button
                            type="button"
                            onClick={() => eliminarPregunta(index)}
                            style={{ marginLeft: "10px" }}
                        >
                            Eliminar pregunta
                        </button>
                    </div>
                ))}

                <button type="button" onClick={agregarPregunta}>
                    + Agregar pregunta
                </button>

                <button
                    type="button"
                    onClick={guardarEncuesta}
                    disabled={guardando}
                >
                    {guardando ? "Guardando..." : "Guardar encuesta"}
                </button>

            </div>
        </div>
    );
}

export default GestionEncuestas;
