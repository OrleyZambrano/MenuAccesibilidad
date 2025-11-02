import { useEffect } from "react";
import AccessibilityMenu from "./AccessibilityMenu";
import "./Principal.css";

export default function Principal() {
  useEffect(() => {
    const statusEl = document.getElementById("status-message");
    if (statusEl) statusEl.textContent = "Sesión iniciada correctamente.";

    // Skip link functionality
    const skipLink = document.getElementById("skip-to-main");
    if (skipLink) {
      skipLink.addEventListener("click", (e) => {
        e.preventDefault();
        const mainContent = document.getElementById("main-content");
        if (mainContent) {
          mainContent.focus();
          mainContent.scrollIntoView();
        }
      });
    }

    // Keyboard navigation for buttons and links
    const handleKeyDown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        e.target.click();
      }
    };

    const interactiveElements = document.querySelectorAll(".nav-link, .btn");
    interactiveElements.forEach((element) => {
      element.addEventListener("keydown", handleKeyDown);
    });

    return () => {
      interactiveElements.forEach((element) => {
        element.removeEventListener("keydown", handleKeyDown);
      });
    };
  }, []);

  return (
    <div className="principal-app">
      <AccessibilityMenu />
      <a
        href="#main-content"
        id="skip-to-main"
        className="skip-link"
        aria-label="Saltar al contenido principal"
      >
        Ir al contenido principal
      </a>{" "}
      <header className="header" role="banner">
        <div className="container header-inner">
          <div className="brand">
            <img
              src="/logo.png"
              alt="Logo del sistema"
              onError={(e) => (e.target.style.display = "none")}
            />
            <div>
              <h1 className="site-title">
                Sistema de Predicción de Tráfico Vehicular
              </h1>
              <p className="tagline">
                IA que analiza datos históricos y en tiempo real para sugerir
                rutas más rápidas
              </p>
            </div>
          </div>

          <nav
            className="nav"
            role="navigation"
            aria-label="Navegación principal"
          >
            <ul className="nav-list" role="menubar">
              <li role="none">
                <a
                  href="#"
                  className="nav-link"
                  aria-current="page"
                  role="menuitem"
                  tabIndex="0"
                  aria-label="Página de inicio activa"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="nav-icon"
                  >
                    <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
                  </svg>
                  Inicio
                </a>
              </li>
              <li role="none">
                <a
                  href="#predicciones"
                  className="nav-link predicciones"
                  role="menuitem"
                  tabIndex="0"
                  aria-label="Ir a predicciones de tráfico"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="nav-icon"
                  >
                    <path d="M3 3v18h18V3H3zm16 16H5V5h14v14zm-10-2h2V9H9v8zm3-3h2V7h-2v7zm3-1h2v-3h-2v3z" />
                  </svg>
                  Predicciones
                </a>
              </li>
              <li role="none">
                <a
                  href="#rutas"
                  className="nav-link rutas"
                  role="menuitem"
                  tabIndex="0"
                  aria-label="Ver rutas sugeridas"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="nav-icon"
                  >
                    <path d="M20.5 3l-.16.03L15 5.1 9 3 3.36 4.9c-.21.07-.36.25-.36.48V20.5c0 .28.22.5.5.5l.16-.03L9 18.9l6 2.1 5.64-1.9c.21-.07.36-.25.36-.48V3.5c0-.28-.22-.5-.5-.5zM15 19l-6-2.11V5l6 2.11V19z" />
                  </svg>
                  Rutas sugeridas
                </a>
              </li>
              <li role="none">
                <a
                  href="#sensores"
                  className="nav-link sensores"
                  role="menuitem"
                  tabIndex="0"
                  aria-label="Monitorear sensores de tráfico"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="nav-icon"
                  >
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 4.38 7 11 7 11s7-6.62 7-11c0-3.87-3.13-7-7-7zm0 2c2.76 0 5 2.24 5 5 0 1.28-.8 3.1-2.14 5.31L12 18.5l-2.86-4.19C7.8 12.1 7 10.28 7 9c0-2.76 2.24-5 5-5zm0 3c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
                    <circle cx="12" cy="9" r="1" />
                  </svg>
                  Sensores
                </a>
              </li>
              <li role="none">
                <a
                  href="#config"
                  className="nav-link config"
                  role="menuitem"
                  tabIndex="0"
                  aria-label="Configurar sistema"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="nav-icon"
                  >
                    <path d="M19.14,12.94c0.04-0.3,0.06-0.61,0.06-0.94c0-0.32-0.02-0.64-0.07-0.94l2.03-1.58c0.18-0.14,0.23-0.41,0.12-0.61 l-1.92-3.32c-0.12-0.22-0.37-0.29-0.59-0.22l-2.39,0.96c-0.5-0.38-1.03-0.7-1.62-0.94L14.4,2.81c-0.04-0.24-0.24-0.41-0.48-0.41 h-3.84c-0.24,0-0.43,0.17-0.47,0.41L9.25,5.35C8.66,5.59,8.12,5.92,7.63,6.29L5.24,5.33c-0.22-0.08-0.47,0-0.59,0.22L2.74,8.87 C2.62,9.08,2.66,9.34,2.86,9.48l2.03,1.58C4.84,11.36,4.82,11.69,4.82,12s0.02,0.64,0.07,0.94l-2.03,1.58 c-0.18,0.14-0.23,0.41-0.12,0.61l1.92,3.32c0.12,0.22,0.37,0.29,0.59,0.22l2.39-0.96c0.5,0.38,1.03,0.7,1.62,0.94l0.36,2.54 c0.05,0.24,0.24,0.41,0.48,0.41h3.84c0.24,0,0.44-0.17,0.47-0.41l0.36-2.54c0.59-0.24,1.13-0.56,1.62-0.94l2.39,0.96 c0.22,0.08,0.47,0,0.59-0.22l1.92-3.32c0.12-0.22,0.07-0.47-0.12-0.61L19.14,12.94z M12,15.6c-1.98,0-3.6-1.62-3.6-3.6 s1.62-3.6,3.6-3.6s3.6,1.62,3.6,3.6S13.98,15.6,12,15.6z" />
                  </svg>
                  Configuración
                </a>
              </li>
              <li role="none">
                <a
                  href="#ayuda"
                  className="nav-link ayuda"
                  role="menuitem"
                  tabIndex="0"
                  aria-label="Obtener ayuda"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="nav-icon"
                  >
                    <path d="M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z" />
                  </svg>
                  Ayuda
                </a>
              </li>
            </ul>
          </nav>

          <div className="header-controls">
            <label htmlFor="search-principal" className="sr-only">
              Buscar en el sistema
            </label>
            <input
              id="search-principal"
              className="search"
              placeholder="Buscar..."
              aria-label="Campo de búsqueda"
              aria-describedby="search-help-principal"
              tabIndex="0"
            />
            <div id="search-help-principal" className="sr-only">
              Presiona Enter para buscar
            </div>
            <label htmlFor="language-select-principal" className="sr-only">
              Seleccionar idioma
            </label>
            <select
              id="language-select-principal"
              aria-label="Cambiar idioma de la interfaz"
              className="lang"
              tabIndex="0"
            >
              <option value="es">Español</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>
      </header>
      <main
        className="container main"
        id="main-content"
        role="main"
        tabIndex="-1"
      >
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-content">
            <h2 id="hero-title">
              Bienvenido al sistema de predicción de tráfico
            </h2>
            <p className="hero-sub">
              Utiliza datos históricos y sensores en tiempo real. El objetivo:
              rutas más rápidas y menos congestión.
            </p>
            <div className="hero-ctas">
              <button
                className="btn primary"
                tabIndex="0"
                aria-label="Entrar al sistema"
              >
                Entrar
              </button>
              <button
                className="btn outline"
                tabIndex="0"
                aria-label="Ver ayuda del sistema"
              >
                Ayuda
              </button>
              <button
                className="btn ghost"
                tabIndex="0"
                aria-label="Salir del sistema"
              >
                Salir
              </button>
            </div>
          </div>
          <div className="hero-aside" aria-hidden="true">
            <div className="stat">
              <div className="stat-value">IA</div>
              <div className="stat-label">Predicción automática</div>
            </div>
          </div>
        </section>

        <div className="grid">
          <article className="content" role="main">
            <h3>Sobre el sistema</h3>
            <p>
              Este sistema combina modelos de IA con información en tiempo real
              para estimar niveles de congestión y proponer rutas alternativas.
              Está pensado como proyecto para la materia de usabilidad: interfaz
              limpia, foco en tareas y mínima distracción.
            </p>

            <section className="modules">
              <h4>Funciones principales</h4>
              <ul>
                <li>Visualización de predicciones por tramo y hora</li>
                <li>Rutas alternativas optimizadas</li>
                <li>Integración con sensores y cámaras</li>
                <li>Exportar reportes y métricas</li>
              </ul>
            </section>
          </article>

          <aside
            className="sidebar"
            role="complementary"
            aria-labelledby="sidebar-title"
          >
            <h4 id="sidebar-title">Novedades</h4>
            <ul className="news-list">
              <li>Modelo IA: predicción v1.2</li>
              <li>Integración con sensores en tiempo real</li>
            </ul>

            <section className="help-box">
              <h5>Ayuda rápida</h5>
              <p>
                Selecciona origen y destino en Predicciones para obtener rutas
                sugeridas.
              </p>
            </section>
          </aside>
        </div>
      </main>
      <footer className="footer" role="contentinfo">
        <div className="container footer-inner">
          <div>Instituto de Transporte</div>
          <div>
            Soporte:{" "}
            <a
              href="mailto:soporte@trafi-example.org"
              aria-label="Enviar correo de soporte"
              tabIndex="0"
            >
              soporte@trafi-example.org
            </a>
          </div>
          <div>
            <a
              href="#"
              aria-label="Leer política y términos de uso"
              tabIndex="0"
            >
              Política y términos de uso
            </a>
          </div>
        </div>
      </footer>
      <div
        id="status-message"
        role="status"
        aria-live="polite"
        className="sr-only"
      ></div>
      
    </div>
  );
}
