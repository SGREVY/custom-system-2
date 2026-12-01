
import { useEffect, useState } from "react";

const API = "https://custom-backend-cxj5.onrender.com";

function Encuestas({ usuario }) {
    const [encuestas, setEncuestas] = useState([]);
    const [respuestas, setRespuestas] = useState({});
    const [cargando, setCargando] = useState(true);
    const [enviando, setEnviando] = useState(false);
    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState("");

    async function cargarEncuestas() {
        try {
            setCargando(true);
            setError("");

            const response = await fetch(
                `${API}/api/encuestas/disponibles?usuarioId=${usuario.id}`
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
        if (usuario?.id) {
            cargarEncuestas();
        }
    }, [usuario?.id]);

    function seleccionarRespuesta(preguntaId, opcionId) {
        setRespuestas((actuales) => ({
            ...actuales,
            [preguntaId]: opcionId
        }));
    }

    async function enviarRespuestas(encuesta) {
        setMensaje("");
        setError("");

        const respuestasEncuesta = encuesta.preguntas.map((pregunta) => ({
            preguntaId: pregunta.id,
            opcionId: respuestas[pregunta.id] || null
        }));

        const faltante = respuestasEncuesta.some(
            (respuesta) => !respuesta.opcionId
        );

        if (faltante) {
            setError("Responde todas las preguntas antes de enviar.");
            return;
        }

        try {
            setEnviando(true);

            const response = await fetch(
                `${API}/api/encuestas/${encuesta.id}/responder?usuarioId=${usuario.id}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        respuestas: respuestasEncuesta
                    })
                }
            );

            const data = await response.json().catch(() => null);

            if (!response.ok) {
                throw new Error(
                    data?.mensaje || data?.message || "No se pudieron enviar las respuestas."
                );
            }

            setMensaje("¡Tus respuestas se enviaron correctamente!");
            setRespuestas({});
            await cargarEncuestas();

        } catch (err) {
            setError(err.message);
        } finally {
            setEnviando(false);
        }
    }

    if (cargando) {
        return <p>Cargando encuestas...</p>;
    }

    return (
        <div style={{ padding: "25px" }}>
            <h1>Encuestas de clima laboral</h1>
            <p>Tu opinión ayuda a mejorar nuestro ambiente de trabajo.</p>

            {mensaje && (
                <p style={{ color: "green" }}>{mensaje}</p>
            )}

            {error && (
                <p style={{ color: "red" }}>{error}</p>
            )}

            {encuestas.length === 0 ? (
                <p>No tienes encuestas pendientes por responder.</p>
            ) : (
                encuestas.map((encuesta) => (
                    <div
                        key={encuesta.id}
                        style={{
                            background: "white",
                            padding: "22px",
                            marginTop: "20px",
                            borderRadius: "12px",
                            boxShadow: "0 2px 8px #00000012"
                        }}
                    >
                        <h2>{encuesta.titulo}</h2>
                        <p>{encuesta.descripcion}</p>

                        {encuesta.preguntas?.map((pregunta, index) => (
                            <div
                                key={pregunta.id}
                                style={{ marginTop: "25px" }}
                            >
                                <h3>
                                    {index + 1}. {pregunta.texto}
                                </h3>

                                {pregunta.opciones?.map((opcion) => (
                                    <label
                                        key={opcion.id}
                                        style={{
                                            display: "block",
                                            margin: "12px 0",
                                            cursor: "pointer"
                                        }}
                                    >
                                        <input
                                            type="radio"
                                            name={`pregunta-${pregunta.id}`}
                                            checked={
                                                respuestas[pregunta.id] === opcion.id
                                            }
                                            onChange={() =>
                                                seleccionarRespuesta(
                                                    pregunta.id,
                                                    opcion.id
                                                )
                                            }
                                        />
                                        {" "}{opcion.texto}
                                    </label>
                                ))}
                            </div>
                        ))}

                        <button
                            onClick={() => enviarRespuestas(encuesta)}
                            disabled={enviando}
                            style={{
                                marginTop: "25px",
                                padding: "12px 20px",
                                cursor: "pointer"
                            }}
                        >
                            {enviando ? "Enviando..." : "Enviar respuestas"}
                        </button>
                    </div>
                ))
            )}
        </div>
    );
}

export default Encuestas;
