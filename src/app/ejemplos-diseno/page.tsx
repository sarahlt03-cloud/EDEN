import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

type Direction = "atelier" | "control";

function MockField({
  label,
  value,
  direction,
}: {
  label: string;
  value: string;
  direction: Direction;
}) {
  return (
    <div>
      <p className={direction === "atelier" ? "text-xs text-[#b7ad98]" : "text-[10px] font-semibold uppercase tracking-[0.12em] text-[#aaa28f]"}>
        {label}
      </p>
      <div
        className={`mt-1.5 flex min-h-9 items-center rounded-lg border px-3 text-xs ${
          direction === "atelier"
            ? "border-[#d7ad45]/20 bg-black/25 text-[#827963]"
            : "border-white/10 bg-[#080808] text-[#817863]"
        }`}
      >
        {value}
      </div>
    </div>
  );
}

function ConceptPreview({
  direction,
  title,
  description,
  number,
}: {
  direction: Direction;
  title: string;
  description: string;
  number: string;
}) {
  const atelier = direction === "atelier";
  const frame = atelier
    ? "border-[#d7ad45]/20 bg-[#0e0d0a]"
    : "border-[#c89b3c]/25 bg-[#11110f]";
  const surface = atelier
    ? "rounded-2xl border border-[#d7ad45]/15 bg-[#15130f]"
    : "rounded-xl border border-white/10 bg-[#171715]";

  return (
    <article
      className={`overflow-hidden rounded-[1.6rem] border shadow-[0_30px_90px_rgba(0,0,0,0.38)] ${frame}`}
    >
      <header className="border-b border-[#d7ad45]/15 px-5 py-5 sm:px-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold tracking-[0.23em] text-[#d7ad45]">
              PROPUESTA {number}
            </p>
            <h2 className={`mt-2 text-2xl text-[#f2ecdc] ${atelier ? "font-serif" : "font-semibold tracking-tight"}`}>
              {title}
            </h2>
            <p className="mt-2 max-w-md text-xs leading-5 text-[#9f957f]">
              {description}
            </p>
          </div>
          <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[9px] font-semibold tracking-[0.13em] ${
            atelier
              ? "border-[#91ad70]/35 text-[#c1d9a5]"
              : "border-[#d7ad45]/25 text-[#d7ad45]"
          }`}>
            {atelier ? "ORO + VERDE SUAVE" : "ORO"}
          </span>
        </div>
      </header>

      <div className="space-y-4 p-3 sm:p-5">
        <section className={`${surface} p-4 sm:p-5`}>
          <div className="flex items-center justify-between border-b border-[#d7ad45]/10 pb-3">
            <Image
              src="/eden/eden-logo-lockup.png"
              alt="EDEN"
              width={840}
              height={300}
              className="h-auto w-24 mix-blend-screen"
            />
            <span className="text-[9px] font-semibold tracking-[0.18em] text-[#8e826b]">
              PÁGINA PÚBLICA
            </span>
          </div>
          <div className="grid gap-4 pt-4 sm:grid-cols-[1fr_0.85fr] sm:items-center">
            <div>
              <p className="text-[9px] font-bold tracking-[0.2em] text-[#d7ad45]">
                GESTIÓN · CONTROL · EDEN
              </p>
              <h3 className={`mt-2 text-2xl leading-tight text-[#f2ecdc] ${atelier ? "font-serif" : "font-semibold tracking-tight"}`}>
                Cada club, bajo control.
              </h3>
              <p className="mt-2 text-xs leading-5 text-[#a99f89]">
                Una plataforma clara para gestionar tu club con tranquilidad.
              </p>
              <span className="mt-3 inline-flex rounded-full bg-gradient-to-r from-[#f1d27b] to-[#c99d36] px-4 py-2 text-[10px] font-bold text-[#100d06]">
                Acceder&nbsp; ↗
              </span>
            </div>
            <div className={`${surface} p-3`}>
              <p className="text-[9px] font-bold tracking-[0.16em] text-[#d7ad45]">
                ACCESO AL CLUB
              </p>
              <p className={`mt-1 text-base text-[#f2ecdc] ${atelier ? "font-serif" : "font-semibold"}`}>
                Bienvenida
              </p>
              <div className="mt-3 space-y-2">
                <MockField label="Usuario" value="tu usuario" direction={direction} />
                <MockField label="Contraseña" value="••••••••••" direction={direction} />
              </div>
              <div className="mt-3 rounded-lg bg-[#d7ad45] px-3 py-2 text-center text-[10px] font-bold text-[#100d06]">
                Entrar
              </div>
            </div>
          </div>
        </section>

        <section className={`${surface} p-4 sm:p-5`}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[9px] font-bold tracking-[0.18em] text-[#d7ad45]">
                INTERIOR · PANEL DEL CLUB
              </p>
              <h3 className={`mt-1 text-lg text-[#f2ecdc] ${atelier ? "font-serif" : "font-semibold"}`}>
                Hola, Club Aurora
              </h3>
            </div>
            <span className={`rounded-full border px-2.5 py-1 text-[9px] ${
              atelier
                ? "border-[#91ad70]/30 bg-[#91ad70]/10 text-[#c1d9a5]"
                : "border-[#d7ad45]/25 bg-[#d7ad45]/[0.06] text-[#e5cc8d]"
            }`}>
              {atelier ? "Acento verde" : "Solo oro"}
            </span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[
              ["128", "Socios"],
              ["24", "Productos"],
              ["18", "Ventas"],
            ].map(([value, label]) => (
              <div key={label} className={`${surface} p-2.5`}>
                <p className={`text-lg text-[#f2d879] ${atelier ? "font-serif" : "font-semibold"}`}>
                  {value}
                </p>
                <p className="mt-0.5 text-[9px] text-[#9f957f]">{label}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-[0.7fr_1.3fr]">
            <nav aria-label="Ejemplo de navegación" className={`${surface} space-y-1 p-2`}>
              {["Resumen", "Socios", "Ajustes"].map((item, index) => (
                <div
                  key={item}
                  className={`rounded-md px-2 py-1.5 text-[9px] ${
                    index === 0
                      ? atelier
                        ? "bg-[#91ad70]/15 text-[#c1d9a5]"
                        : "bg-[#d7ad45]/10 text-[#f2d879]"
                      : "text-[#938873]"
                  }`}
                >
                  {item}
                </div>
              ))}
            </nav>
            <div className={`${surface} p-3`}>
              <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#a99f89]">
                Socios recientes
              </p>
              <div className="mt-2 space-y-2 text-[10px]">
                <div className="flex justify-between gap-2 border-b border-white/5 pb-1.5">
                  <span className="text-[#e6decc]">Alex Rivera</span>
                  <span className={atelier ? "text-[#c1d9a5]" : "text-[#e5cc8d]"}>Activo</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#e6decc]">Sam Taylor</span>
                  <span className={atelier ? "text-[#c1d9a5]" : "text-[#e5cc8d]"}>Activo</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="grid gap-3 sm:grid-cols-2">
          <section className={`${surface} p-4`}>
            <p className="text-[9px] font-bold tracking-[0.16em] text-[#d7ad45]">
              ALTA DE CLUB
            </p>
            <h3 className={`mt-1 text-base text-[#f2ecdc] ${atelier ? "font-serif" : "font-semibold"}`}>
              Crear espacio
            </h3>
            <div className="mt-3 space-y-2">
              <MockField label="Nombre del club" value="Nombre del club" direction={direction} />
              <MockField label="Usuario" value="usuario-club" direction={direction} />
            </div>
            <div className="mt-3 rounded-lg bg-[#d7ad45] px-3 py-2 text-center text-[9px] font-bold text-[#100d06]">
              Crear club
            </div>
          </section>
          <section className={`${surface} p-4`}>
            <p className="text-[9px] font-bold tracking-[0.16em] text-[#d7ad45]">
              ALTA DE SOCIO
            </p>
            <h3 className={`mt-1 text-base text-[#f2ecdc] ${atelier ? "font-serif" : "font-semibold"}`}>
              Nuevo registro
            </h3>
            <div className="mt-3 space-y-2">
              <MockField label="Nombre completo" value="Nombre del socio" direction={direction} />
              <MockField label="Correo" value="correo@ejemplo.com" direction={direction} />
            </div>
            <div className="mt-3 rounded-lg border border-[#d7ad45]/30 px-3 py-2 text-center text-[9px] font-semibold text-[#f2d879]">
              Guardar socio
            </div>
          </section>
        </div>
      </div>
    </article>
  );
}

export default function DesignExamplesPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#080808] px-4 py-8 text-[#f2ecdc] sm:px-8 sm:py-12">
      <div className="mx-auto max-w-[1500px]">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#d7ad45]/15 pb-6">
          <div>
            <p className="eden-kicker">EDEN · DISEÑO</p>
            <h1 className="mt-2 font-serif text-3xl text-[#f2ecdc] sm:text-4xl">
              Dos caminos para tu marca
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#a99f89]">
              Maquetas de ejemplo para comparar portada, acceso, panel y altas.
              Todo lo que ves es ficticio y no se guarda.
            </p>
          </div>
          <Link href="/" className="eden-secondary-button rounded-full px-4 py-2 text-sm">
            Volver a la portada
          </Link>
        </header>

        <div className="grid items-start gap-6 xl:grid-cols-2">
          <ConceptPreview
            direction="atelier"
            number="A"
            title="EDEN Atelier"
            description="Más elegante y espacioso. Mantiene el oro como protagonista y añade verde salvia solo en estados y selección."
          />
          <ConceptPreview
            direction="control"
            number="B"
            title="EDEN Control"
            description="Más compacto y operativo. Misma marca oro y negro, con el panel y los datos más visibles."
          />
        </div>
      </div>
    </main>
  );
}
