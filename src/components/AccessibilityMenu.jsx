import { useState, useEffect, useRef, useCallback } from "react";
import "./AccessibilityMenu.css";

const AccessibilityMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [settings, setSettings] = useState({
    fontSize: 100,
    highContrast: false,
    grayscale: false,
    lineHeight: 1.5,
    letterSpacing: 0,
    textToSpeech: false,
    readingGuide: false,
    linkHighlight: false,
  });

  const mouseOverHandlerRef = useRef(null);

  // Cargar preferencias guardadas
  useEffect(() => {
    const savedSettings = localStorage.getItem("accessibilitySettings");
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  }, []);

  // Aplicar configuraciones al documento
  useEffect(() => {
    const root = document.documentElement;

    // Tamaño de fuente
    root.style.fontSize = `${settings.fontSize}%`;

    // Alto contraste
    if (settings.highContrast) {
      document.body.classList.add("high-contrast");
    } else {
      document.body.classList.remove("high-contrast");
    }

    // Escala de grises
    if (settings.grayscale) {
      document.body.classList.add("grayscale");
    } else {
      document.body.classList.remove("grayscale");
    }

    // Espaciado de líneas
    root.style.setProperty("--line-height", settings.lineHeight);

    // Espaciado de letras
    root.style.setProperty("--letter-spacing", `${settings.letterSpacing}px`);

    // Resaltado de enlaces
    if (settings.linkHighlight) {
      document.body.classList.add("link-highlight");
    } else {
      document.body.classList.remove("link-highlight");
    }

    // Guardar en localStorage
    localStorage.setItem("accessibilitySettings", JSON.stringify(settings));
  }, [settings]);

  // Atajos de teclado
  useEffect(() => {
    const handleKeyPress = (e) => {
      // Alt + A para abrir menú
      if (e.altKey && e.key === "a") {
        e.preventDefault();
        setIsOpen(!isOpen);
      }
      // Alt + R para resetear
      if (e.altKey && e.key === "r") {
        e.preventDefault();
        handleReset();
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [isOpen]);

  const updateSetting = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    const defaultSettings = {
      fontSize: 100,
      highContrast: false,
      grayscale: false,
      lineHeight: 1.5,
      letterSpacing: 0,
      textToSpeech: false,
      readingGuide: false,
      linkHighlight: false,
    };
    setSettings(defaultSettings);
    localStorage.removeItem("accessibilitySettings");
  };

  // Función de lectura de pantalla
  const speakText = (text) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel(); // Cancelar cualquier lectura anterior
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "es-ES";
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Handler para mouseover usando useCallback para mantener la referencia
  const handleMouseOver = useCallback(
    (e) => {
      if (!settings.textToSpeech) return; // No hacer nada si está desactivado

      const text = e.target.textContent?.trim();
      if (text && text.length > 0 && text.length < 200) {
        speakText(text);
      }
    },
    [settings.textToSpeech]
  );

  // useEffect para manejar el event listener del lector de pantalla
  useEffect(() => {
    if (settings.textToSpeech) {
      speakText(
        "Lector de pantalla activado. Pase el cursor sobre cualquier texto para escucharlo."
      );
      document.addEventListener("mouseover", handleMouseOver);
    } else {
      window.speechSynthesis.cancel();
      document.removeEventListener("mouseover", handleMouseOver);
    }

    // Cleanup al desmontar el componente
    return () => {
      document.removeEventListener("mouseover", handleMouseOver);
      window.speechSynthesis.cancel();
    };
  }, [settings.textToSpeech, handleMouseOver]);

  const toggleTextToSpeech = () => {
    updateSetting("textToSpeech", !settings.textToSpeech);
  };

  return (
    <>
      {/* Botón flotante */}
      <button
        className="accessibility-button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Abrir menú de accesibilidad"
        aria-expanded={isOpen}
        aria-controls="accessibility-panel"
        title="Menú de Accesibilidad (Alt + A)"
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Icono de accesibilidad mejorado */}
          <circle cx="12" cy="4" r="2" fill="currentColor" />
          <path
            d="M15.89 8.11C15.5 7.72 14.83 7.72 14.44 8.11L12 10.55L9.56 8.11C9.17 7.72 8.5 7.72 8.11 8.11C7.72 8.5 7.72 9.17 8.11 9.56L10.55 12L8.11 14.44C7.72 14.83 7.72 15.5 8.11 15.89C8.5 16.28 9.17 16.28 9.56 15.89L12 13.45L14.44 15.89C14.83 16.28 15.5 16.28 15.89 15.89C16.28 15.5 16.28 14.83 15.89 14.44L13.45 12L15.89 9.56C16.28 9.17 16.28 8.5 15.89 8.11Z"
            fill="currentColor"
            opacity="0.3"
          />
          <path
            d="M12 6C10.34 6 9 7.34 9 9V11C9 11.55 9.45 12 10 12S11 11.55 11 10V9C11 8.45 11.45 8 12 8S13 8.45 13 9V10C13 11.55 13.45 12 14 12S15 11.55 15 11V9C15 7.34 13.66 6 12 6Z"
            fill="currentColor"
          />
          <path
            d="M7 16V18C7 19.1 7.9 20 9 20H15C16.1 20 17 19.1 17 18V16C17 15.45 16.55 15 16 15S15 15.45 15 16V18H9V16C9 15.45 8.55 15 8 15S7 15.45 7 16Z"
            fill="currentColor"
          />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
        </svg>
        <div className="accessibility-pulse"></div>
      </button>

      {/* Panel de accesibilidad */}
      {isOpen && (
        <div
          id="accessibility-panel"
          className="accessibility-panel"
          role="dialog"
          aria-label="Panel de configuración de accesibilidad"
        >
          <div className="panel-header">
            <h2 id="accessibility-title">Accesibilidad</h2>
            <button
              className="close-button"
              onClick={() => setIsOpen(false)}
              aria-label="Cerrar menú de accesibilidad"
            >
              ✕
            </button>
          </div>

          <div className="panel-content">
            {/* Tamaño de texto */}
            <div className="control-group">
              <label htmlFor="font-size-slider">
                Tamaño de texto: {settings.fontSize}%
              </label>
              <input
                id="font-size-slider"
                type="range"
                min="80"
                max="200"
                step="10"
                value={settings.fontSize}
                onChange={(e) =>
                  updateSetting("fontSize", parseInt(e.target.value))
                }
                aria-valuemin="80"
                aria-valuemax="200"
                aria-valuenow={settings.fontSize}
                aria-label="Ajustar tamaño de texto"
              />
              <div className="range-labels">
                <span>A</span>
                <span style={{ fontSize: "1.5em" }}>A</span>
              </div>
            </div>

            {/* Espaciado de líneas */}
            <div className="control-group">
              <label htmlFor="line-height-slider">
                Espaciado de líneas: {settings.lineHeight.toFixed(1)}
              </label>
              <input
                id="line-height-slider"
                type="range"
                min="1"
                max="2.5"
                step="0.1"
                value={settings.lineHeight}
                onChange={(e) =>
                  updateSetting("lineHeight", parseFloat(e.target.value))
                }
                aria-valuemin="1"
                aria-valuemax="2.5"
                aria-valuenow={settings.lineHeight}
              />
            </div>

            {/* Espaciado de letras */}
            <div className="control-group">
              <label htmlFor="letter-spacing-slider">
                Espaciado de letras: {settings.letterSpacing}px
              </label>
              <input
                id="letter-spacing-slider"
                type="range"
                min="0"
                max="5"
                step="0.5"
                value={settings.letterSpacing}
                onChange={(e) =>
                  updateSetting("letterSpacing", parseFloat(e.target.value))
                }
                aria-valuemin="0"
                aria-valuemax="5"
                aria-valuenow={settings.letterSpacing}
              />
            </div>

            {/* Toggles */}
            <div className="toggles-group">
              <button
                className={`toggle-button ${
                  settings.highContrast ? "active" : ""
                }`}
                onClick={() =>
                  updateSetting("highContrast", !settings.highContrast)
                }
                aria-pressed={settings.highContrast}
                aria-label="Activar contraste alto"
                data-text="Contraste Alto"
              >
                <span className="icon">◐</span>
                <span className="button-text">Contraste Alto</span>
              </button>

              <button
                className={`toggle-button ${
                  settings.grayscale ? "active" : ""
                }`}
                onClick={() => updateSetting("grayscale", !settings.grayscale)}
                aria-pressed={settings.grayscale}
                aria-label="Activar escala de grises"
                data-text="Escala de Grises"
              >
                <span className="icon">⚫</span>
                <span className="button-text">Escala de Grises</span>
              </button>

              <button
                className={`toggle-button ${
                  settings.linkHighlight ? "active" : ""
                }`}
                onClick={() =>
                  updateSetting("linkHighlight", !settings.linkHighlight)
                }
                aria-pressed={settings.linkHighlight}
                aria-label="Resaltar enlaces"
                data-text="Resaltar Enlaces"
              >
                <span className="icon">🔗</span>
                <span className="button-text">Resaltar Enlaces</span>
              </button>

              <button
                className={`toggle-button ${
                  settings.textToSpeech ? "active" : ""
                }`}
                onClick={toggleTextToSpeech}
                aria-pressed={settings.textToSpeech}
                aria-label="Activar lector de pantalla"
                data-text="Lector de Pantalla"
              >
                <span className="icon">🔊</span>
                <span className="button-text">Lector de Pantalla</span>
              </button>
            </div>

            {/* Botón de reset */}
            <button
              className="reset-button"
              onClick={handleReset}
              aria-label="Restaurar configuración predeterminada (Alt + R)"
            >
              Restaurar valores predeterminados
            </button>

            {/* Información de atajos */}
            <div
              className="shortcuts-info"
              role="region"
              aria-label="Atajos de teclado"
            >
              <h3>Atajos de teclado:</h3>
              <ul>
                <li>
                  <kbd>Alt</kbd> + <kbd>A</kbd> - Abrir/Cerrar menú
                </li>
                <li>
                  <kbd>Alt</kbd> + <kbd>R</kbd> - Restaurar valores
                </li>
                <li>
                  <kbd>Tab</kbd> - Navegar entre controles
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Anuncio para lectores de pantalla */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {isOpen ? "Menú de accesibilidad abierto" : ""}
      </div>
    </>
  );
};

export default AccessibilityMenu;
