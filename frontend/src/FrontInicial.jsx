import React, { useMemo, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import logo from "./assets/LOGODEF2.png"; // si usas /public, borra esta línea y usa src="/LOGODEF2.png"

const BRAND = {
  primary: "#0B3B8C",
  bg: "#F8FAFC",
  card: "#FFFFFF",
  border: "#D1D5DB",
  text: "#0F172A",
};

/* catálogos */
const sexoOpts = ["Masculino", "Femenino", "Otro", "No informa"];
const estadoCivilOpts = [
  "Soltero/a",
  "Casado/a",
  "Unión libre",
  "Separado/a",
  "Viudo/a",
  "No informa",
];
const escolaridadOpts = [
  "Sin escolaridad",
  "Primaria",
  "Secundaria",
  "Técnico/tecnólogo",
  "Universitario",
  "Postgrado",
  "No informa",
];
const estadoAudienciaOpts = [
  "Programada",
  "Realizada",
  "Cancelada",
  "Aplazada",
];
const atribuibleOpts = ["Defensa", "Fiscalía", "Juez", "Usuario", "No aplica"];
const turnoOpts = ["Turno A", "Turno B", "Turno C", "No aplica"];
const programaOpts = ["Penal acusatorio", "Penal adolescente"];
const tipoDocumentoOpts = ["CC", "TI", "CE", "PA", "PEP", "Otro"];
const estadoProcesoOpts = [
  "En curso",
  "Archivado",
  "Preclusion",
  "Condena",
  "Absolución",
  "Otro",
];
const delitosCatalogo = [
  "Homicidio",
  "Hurto",
  "Tráfico de estupefacientes",
  "Violencia intrafamiliar",
  "Concierto para delinquir",
  "Lesiones personales",
  "Delitos sexuales",
  "Porte ilegal de armas",
];
const capturadoLibertaOpts = ["Capturado", "En libertad", "Desconocido"];

/* validación */
const schema = z.object({
  cedulaDefensor: z.string().min(4, "Ingrese la cédula del defensor"),
  penaGeneralArea: z.string().optional(),
  periodo: z.string().min(4, "Ingrese periodo (AAAA-MM)"),
  tipoAudiencia: z.string().min(1, "Seleccione el tipo de audiencia"),
  fechaProgramada: z.string().min(1, "Seleccione una fecha"),
  estadoAudiencia: z.string().min(1, "Seleccione un estado"),
  fechaRealizada: z.string().optional(),
  atribuibleA: z.string().optional(),
  observaciones: z.string().optional(),
  turno: z.string().optional(),
  usuarioPPL: z.string().optional(),
  programa: z.string().min(1, "Seleccione el programa"),
  procesosActivosMesAnterior: z.coerce.number().int().nonnegative().default(0),
  procesosAsignadosMes: z.coerce.number().int().nonnegative().default(0),

  tipoDocumento: z.string().min(1, "Requerido"),
  numeroDocumento: z.string().min(3, "Requerido"),
  codigoSPOA: z.string().optional(),
  nombres: z.string().min(1, "Requerido"),
  apellidos: z.string().min(1, "Requerido"),
  alias: z.string().optional(),
  sexo: z.string().min(1, "Requerido"),
  edad: z.coerce.number().int().min(0).max(120),
  departamento: z.string().optional(),
  municipio: z.string().optional(),
  direccion: z.string().optional(),
  telefono: z.string().optional(),
  ocupacion: z.string().optional(),
  escolaridad: z.string().optional(),
  estadoCivil: z.string().optional(),
  numeroHijos: z.coerce.number().int().min(0).default(0),

  delitos: z.array(z.string()).min(0).default([]),
  asignadoCapturaLiberta: z.string().optional(),
  estadoProceso: z.string().optional(),
  controlCaptura: z.boolean().default(false),
  imputacion: z.boolean().default(false),
  medidaAseguramiento: z.boolean().default(false),
  audienciaVTT: z.boolean().default(false),
  acuerdosPreacuerdos: z.boolean().default(false),
  etapaJuicio: z.boolean().default(false),
  individualizacionPena: z.boolean().default(false),
  terminacionAnio: z.boolean().default(false),
  audienciaFallo: z.boolean().default(false),
  audienciaIncidenteRI: z.boolean().default(false),
  recursosAnio: z.boolean().default(false),
  aplicaBeneficio: z.boolean().default(false),
  tipoBeneficio: z.string().optional(),
});

/* UI primitives */
const Card = ({ children }) => (
  <div
    style={{
      background: BRAND.card,
      borderRadius: 14,
      padding: 20,
      border: `1px solid ${BRAND.border}`,
      boxShadow: "0 1px 2px rgba(0,0,0,.05)",
    }}
  >
    {children}
  </div>
);

const Row = ({ children }) => (
  <div
    style={{
      display: "grid",
      gridTemplateColumns: "repeat(12, minmax(0, 1fr))",
      gap: 16,
      alignItems: "start",
    }}
  >
    {children}
  </div>
);

const Field = ({ label, children, error, span = 6 }) => (
  <div style={{ gridColumn: `span ${span}`, minWidth: 0 }}>
    <label
      style={{
        fontSize: 12,
        fontWeight: 600,
        display: "block",
        marginBottom: 6,
      }}
    >
      {label}
    </label>
    {children}
    {error ? (
      <div style={{ color: "#B91C1C", fontSize: 12, marginTop: 4 }}>
        {String(error)}
      </div>
    ) : null}
  </div>
);

const inputStyle = {
  width: "100%",
  minWidth: 0, // evita overflow en grid
  padding: "10px 12px",
  borderRadius: 10,
  border: `1px solid ${BRAND.border}`,
  outline: "none",
  fontSize: 14,
  fontFamily: "inherit",
};

export default function FrontInicial() {
  const [tab, setTab] = useState("identificacion");
  const [delitoQuery, setDelitoQuery] = useState("");

  const delitosFiltrados = useMemo(
    () =>
      delitosCatalogo.filter((d) =>
        d.toLowerCase().includes(delitoQuery.toLowerCase())
      ),
    [delitoQuery]
  );

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { delitos: [] },
  });

const onSubmit = async (values) => {
  try {
    const resp = await fetch("http://localhost:4000/api/penal-registros", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    const data = await resp.json();

    if (!resp.ok) {
      alert("Error al guardar: " + JSON.stringify(data));
      return;
    }

    alert("Registro guardado correctamente.");
    console.log("Backend respondió:", data);

  } catch (err) {
    console.error(err);
    alert("Error de conexión con el backend.");
  }
};

  const toggleDelito = (v) => {
    const current = watch("delitos") || [];
    setValue(
      "delitos",
      current.includes(v) ? current.filter((x) => x !== v) : [...current, v]
    );
  };

  const delitosSeleccionados = watch("delitos") || [];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: BRAND.bg,
        padding: 24,
        color: BRAND.text,
        fontFamily:
          'Inter, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      }}
    >
      {/* reset pequeño + fuente global */}
      <style>{`
        *{ box-sizing: border-box; }
        html,body,#root{ height:100%; }
        body{ margin:0; }
      `}</style>

      <div style={{ maxWidth: 1120, margin: "0 auto" }}>
        {/* header */}
        <header
          style={{
            background: BRAND.card,
            border: `1px solid ${BRAND.border}`,
            borderRadius: 14,
            padding: 16,
            marginBottom: 16,
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 200px",
              gap: 16,
              alignItems: "center",
            }}
          >
            <div>
              <div
                style={{ color: BRAND.primary, fontWeight: 800, fontSize: 18 }}
              >
                Gestión y Registro de información – Dirección Nacional de
                Defensoría Pública
              </div>
              <div style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>
                Registro unificado de información para todas las áreas que
                conforman la Dirección Nacional de Defensoria Pública de la
                Defensoría del Pueblo.
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "end" }}>
              <img
                src={logo} // si usas /public: "/LOGODEF2.png"
                alt="Logo Defensoría"
                style={{ height: 56, objectFit: "contain" }}
              />
            </div>
          </div>
        </header>

        {/* tabs */}
        <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          {[
            ["identificacion", "1) Identificación"],
            ["audiencias", "2) Audiencias"],
            ["procesado", "3) Procesado"],
            ["proceso", "4) Proceso"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setTab(value)}
              style={{
                padding: "8px 12px",
                borderRadius: 10,
                border: `1px solid ${
                  tab === value ? BRAND.primary : BRAND.border
                }`,
                background: tab === value ? BRAND.primary : BRAND.card,
                color: tab === value ? "#FFFFFF" : BRAND.text,
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <Card>
          <form onSubmit={handleSubmit(onSubmit)}>
            {/* IDENTIFICACIÓN */}
            {tab === "identificacion" && (
              <>
                <Row>
                  <Field
                    label="Cédula del defensor"
                    error={errors.cedulaDefensor?.message}
                    span={6}
                  >
                    <div style={{ display: "flex", gap: 8, minWidth: 0 }}>
                      <input
                        placeholder="Buscar en base…"
                        {...register("cedulaDefensor")}
                        style={{ ...inputStyle, flex: 1 }}
                      />
                      <button
                        type="button"
                        style={{
                          padding: "10px 14px",
                          borderRadius: 10,
                          border: `1px solid ${BRAND.border}`,
                          background: "#F3F4F6",
                          cursor: "pointer",
                          whiteSpace: "nowrap",
                        }}
                      >
                        Buscar
                      </button>
                    </div>
                  </Field>

                  <Field label="Pena general (área)" span={6}>
                    <input
                      placeholder="Ej.: Penal"
                      {...register("penaGeneralArea")}
                      style={inputStyle}
                    />
                  </Field>

                  <Field
                    label="Programa"
                    error={errors.programa?.message}
                    span={6}
                  >
                    <select {...register("programa")} style={inputStyle}>
                      <option value="">Seleccione…</option>
                      {programaOpts.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field
                    label="Periodo (AAAA-MM)"
                    error={errors.periodo?.message}
                    span={6}
                  >
                    <input
                      placeholder="2025-09"
                      {...register("periodo")}
                      style={inputStyle}
                    />
                  </Field>

                  <Field label="# procesos activos (mes anterior)" span={6}>
                    <input
                      type="number"
                      min={0}
                      {...register("procesosActivosMesAnterior")}
                      style={inputStyle}
                    />
                  </Field>

                  <Field label="# procesos asignados (mes)" span={6}>
                    <input
                      type="number"
                      min={0}
                      {...register("procesosAsignadosMes")}
                      style={inputStyle}
                    />
                  </Field>
                </Row>

                <div style={{ marginTop: 16, textAlign: "right" }}>
                  <button
                    type="button"
                    onClick={() => setTab("audiencias")}
                    style={{
                      padding: "10px 14px",
                      borderRadius: 10,
                      border: "none",
                      background: BRAND.primary,
                      color: "#fff",
                      cursor: "pointer",
                    }}
                  >
                    Continuar →
                  </button>
                </div>
              </>
            )}

            {/* AUDIENCIAS */}
            {tab === "audiencias" && (
              <>
                <Row>
                  <Field
                    label="Tipo de audiencia"
                    error={errors.tipoAudiencia?.message}
                    span={6}
                  >
                    <input
                      placeholder="P. ej.: Imputación, Preparación, Juicio…"
                      {...register("tipoAudiencia")}
                      style={inputStyle}
                    />
                  </Field>
                  <Field label="Fecha programada" span={3}>
                    <input
                      type="date"
                      {...register("fechaProgramada")}
                      style={inputStyle}
                    />
                  </Field>
                  <Field label="Estado" span={3}>
                    <select {...register("estadoAudiencia")} style={inputStyle}>
                      <option value="">Seleccione…</option>
                      {estadoAudienciaOpts.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Fecha realizada" span={3}>
                    <input
                      type="date"
                      {...register("fechaRealizada")}
                      style={inputStyle}
                    />
                  </Field>
                  <Field label="Atribuible a" span={3}>
                    <select {...register("atribuibleA")} style={inputStyle}>
                      <option value="">Seleccione…</option>
                      {atribuibleOpts.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Observaciones" span={12}>
                    <textarea
                      rows={3}
                      {...register("observaciones")}
                      placeholder="Notas relevantes…"
                      style={{ ...inputStyle, minHeight: 90 }}
                    />
                  </Field>
                  <Field label="Turno" span={6}>
                    <select {...register("turno")} style={inputStyle}>
                      <option value="">Seleccione…</option>
                      {turnoOpts.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Usuario PPL asociado" span={6}>
                    <input
                      placeholder="Nombre o identificador"
                      {...register("usuarioPPL")}
                      style={inputStyle}
                    />
                  </Field>
                </Row>

                <div style={{ marginTop: 16, textAlign: "right" }}>
                  <button
                    type="button"
                    onClick={() => setTab("procesado")}
                    style={{
                      padding: "10px 14px",
                      borderRadius: 10,
                      border: "none",
                      background: BRAND.primary,
                      color: "#fff",
                      cursor: "pointer",
                    }}
                  >
                    Continuar →
                  </button>
                </div>
              </>
            )}

            {/* PROCESADO */}
            {tab === "procesado" && (
              <>
                <Row>
                  <Field label="Tipo de documento" span={3}>
                    <select {...register("tipoDocumento")} style={inputStyle}>
                      <option value="">Seleccione…</option>
                      {tipoDocumentoOpts.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Número de documento" span={3}>
                    <input
                      {...register("numeroDocumento")}
                      style={inputStyle}
                    />
                  </Field>
                  <Field label="Código SPOA" span={3}>
                    <input {...register("codigoSPOA")} style={inputStyle} />
                  </Field>
                  <Field label="Alias" span={3}>
                    <input {...register("alias")} style={inputStyle} />
                  </Field>

                  <Field label="Nombres" span={6}>
                    <input {...register("nombres")} style={inputStyle} />
                  </Field>
                  <Field label="Apellidos" span={6}>
                    <input {...register("apellidos")} style={inputStyle} />
                  </Field>

                  <Field label="Sexo" span={4}>
                    <select {...register("sexo")} style={inputStyle}>
                      <option value="">Seleccione…</option>
                      {sexoOpts.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Edad" span={2}>
                    <input
                      type="number"
                      min={0}
                      max={120}
                      {...register("edad")}
                      style={inputStyle}
                    />
                  </Field>
                  <Field label="Departamento" span={3}>
                    <input {...register("departamento")} style={inputStyle} />
                  </Field>
                  <Field label="Municipio" span={3}>
                    <input {...register("municipio")} style={inputStyle} />
                  </Field>

                  <Field label="Dirección" span={12}>
                    <input {...register("direccion")} style={inputStyle} />
                  </Field>

                  <Field label="Teléfono" span={6}>
                    <input {...register("telefono")} style={inputStyle} />
                  </Field>
                  <Field label="Ocupación" span={6}>
                    <input {...register("ocupacion")} style={inputStyle} />
                  </Field>

                  <Field label="Nivel de escolaridad" span={4}>
                    <select {...register("escolaridad")} style={inputStyle}>
                      <option value="">Seleccione…</option>
                      {escolaridadOpts.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Estado civil" span={4}>
                    <select {...register("estadoCivil")} style={inputStyle}>
                      <option value="">Seleccione…</option>
                      {estadoCivilOpts.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Número de hijos" span={4}>
                    <input
                      type="number"
                      min={0}
                      {...register("numeroHijos")}
                      style={inputStyle}
                    />
                  </Field>
                </Row>

                <div style={{ marginTop: 16, textAlign: "right" }}>
                  <button
                    type="button"
                    onClick={() => setTab("proceso")}
                    style={{
                      padding: "10px 14px",
                      borderRadius: 10,
                      border: "none",
                      background: BRAND.primary,
                      color: "#fff",
                      cursor: "pointer",
                    }}
                  >
                    Continuar →
                  </button>
                </div>
              </>
            )}

            {/* PROCESO */}
            {tab === "proceso" && (
              <>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(12,minmax(0,1fr))",
                    gap: 16,
                    alignItems: "start",
                    marginBottom: 12,
                  }}
                >
                  <div style={{ gridColumn: "span 8", minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>
                      Delitos (selección múltiple)
                    </div>
                    <div style={{ fontSize: 12, color: "#64748B" }}>
                      Escriba para filtrar y haga clic para agregar/remover.
                    </div>
                    <div style={{ marginTop: 8 }}>
                      {delitosFiltrados.map((d) => {
                        const active = delitosSeleccionados.includes(d);
                        return (
                          <button
                            key={d}
                            type="button"
                            onClick={() => toggleDelito(d)}
                            style={{
                              marginRight: 8,
                              marginBottom: 8,
                              padding: "6px 10px",
                              borderRadius: 999,
                              border: `1px solid ${
                                active ? BRAND.primary : BRAND.border
                              }`,
                              background: active ? BRAND.primary : BRAND.card,
                              color: active ? "#fff" : BRAND.text,
                              cursor: "pointer",
                            }}
                          >
                            {d}
                          </button>
                        );
                      })}
                    </div>
                    <div
                      style={{ marginTop: 6, fontSize: 12, color: "#334155" }}
                    >
                      Seleccionados:{" "}
                      {delitosSeleccionados.length
                        ? delitosSeleccionados.join(", ")
                        : "—"}
                    </div>
                  </div>

                  <div style={{ gridColumn: "span 4", minWidth: 0 }}>
                    <input
                      placeholder="Filtrar catálogo"
                      value={delitoQuery}
                      onChange={(e) => setDelitoQuery(e.target.value)}
                      style={inputStyle}
                    />
                  </div>

                  <Field label="Asignados (capturados/liberta)" span={6}>
                    <select
                      {...register("asignadoCapturaLiberta")}
                      style={inputStyle}
                    >
                      <option value="">Seleccione…</option>
                      {capturadoLibertaOpts.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Estado" span={6}>
                    <select {...register("estadoProceso")} style={inputStyle}>
                      <option value="">Seleccione…</option>
                      {estadoProcesoOpts.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Control de captura" span={12}>
                    <Controller
                      control={control}
                      name="controlCaptura"
                      render={({ field }) => (
                        <label
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 8,
                            fontSize: 13,
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={!!field.value}
                            onChange={(e) => field.onChange(e.target.checked)}
                          />
                          Control de captura
                        </label>
                      )}
                    />
                  </Field>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(12,minmax(0,1fr))",
                    gap: 12,
                  }}
                >
                  {[
                    ["imputacion", "Imputación"],
                    ["medidaAseguramiento", "Medida de aseguramiento"],
                    [
                      "audienciaVTT",
                      "Audiencia libertad por vencimiento de términos",
                    ],
                    [
                      "acuerdosPreacuerdos",
                      "Negociación de acuerdos / preacuerdos",
                    ],
                    ["etapaJuicio", "Etapa de juicio"],
                    ["individualizacionPena", "Individualización de la pena"],
                    ["terminacionAnio", "Terminación del año"],
                    ["audienciaFallo", "Audiencia de fallo"],
                    [
                      "audienciaIncidenteRI",
                      "Incidente de reparación integral",
                    ],
                    ["recursosAnio", "Recursos del año"],
                    ["aplicaBeneficio", "¿Aplica beneficio administrativo?"],
                  ].map(([name, label]) => (
                    <div
                      key={name}
                      style={{ gridColumn: "span 4", minWidth: 0 }}
                    >
                      <Controller
                        control={control}
                        name={name}
                        render={({ field }) => (
                          <label
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 8,
                              fontSize: 13,
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={!!field.value}
                              onChange={(e) => field.onChange(e.target.checked)}
                            />
                            {label}
                          </label>
                        )}
                      />
                    </div>
                  ))}
                </div>

                {watch("aplicaBeneficio") && (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(12,minmax(0,1fr))",
                      gap: 16,
                      marginTop: 12,
                    }}
                  >
                    <Field label="Tipo de beneficio" span={6}>
                      <input
                        placeholder="Describa el beneficio"
                        {...register("tipoBeneficio")}
                        style={inputStyle}
                      />
                    </Field>
                  </div>
                )}

                <div
                  style={{
                    marginTop: 16,
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: 8,
                  }}
                >
                  <button
                    type="button"
                    onClick={() =>
                      window.scrollTo({ top: 0, behavior: "smooth" })
                    }
                    style={{
                      padding: "10px 14px",
                      borderRadius: 10,
                      border: `1px solid ${BRAND.border}`,
                      background: BRAND.card,
                      cursor: "pointer",
                    }}
                  >
                    Revisar
                  </button>
                  <button
                    type="submit"
                    style={{
                      padding: "10px 14px",
                      borderRadius: 10,
                      border: "none",
                      background: BRAND.primary,
                      color: "#fff",
                      cursor: "pointer",
                    }}
                  >
                    Enviar
                  </button>
                </div>
              </>
            )}
          </form>
        </Card>
      </div>
    </div>
  );
}
