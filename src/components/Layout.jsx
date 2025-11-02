import { Outlet, NavLink } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import AccessibilityMenu from "./AccessibilityMenu";
import "./Layout.css";

export default function Layout() {
  const [openSubmenu, setOpenSubmenu] = useState(null);
  const [focusedMenuItem, setFocusedMenuItem] = useState(-1);
  const menuRef = useRef(null);
  const timeoutRef = useRef(null);

  // Definir estructura de submenús
  const menuItems = [
    {
      id: "inicio",
      to: "/",
      label: "Inicio",
      ariaLabel: "Ir a página de inicio",
      subItems: [
        {
          to: "/",
          label: "Resumen General",
          ariaLabel: "Ver resumen general del sistema",
        },
        {
          to: "/dashboard",
          label: "Panel de Control",
          ariaLabel: "Acceder al panel de control",
        },
        {
          to: "/estadisticas",
          label: "Estadísticas",
          ariaLabel: "Ver estadísticas del tráfico",
        },
      ],
    },
    {
      id: "predicciones",
      to: "/predicciones",
      label: "Predicciones",
      ariaLabel: "Ir a predicciones de tráfico",
      subItems: [
        {
          to: "/predicciones/tiempo-real",
          label: "Tiempo Real",
          ariaLabel: "Ver predicciones en tiempo real",
        },
        {
          to: "/predicciones/historicas",
          label: "Históricas",
          ariaLabel: "Consultar predicciones históricas",
        },
        {
          to: "/predicciones/modelos",
          label: "Modelos IA",
          ariaLabel: "Gestionar modelos de inteligencia artificial",
        },
      ],
    },
    {
      id: "rutas",
      to: "/rutas",
      label: "Rutas sugeridas",
      ariaLabel: "Ver rutas sugeridas",
      subItems: [
        {
          to: "/rutas/optimas",
          label: "Rutas Óptimas",
          ariaLabel: "Ver rutas más eficientes",
        },
        {
          to: "/rutas/alternativas",
          label: "Alternativas",
          ariaLabel: "Explorar rutas alternativas",
        },
        {
          to: "/rutas/favoritas",
          label: "Favoritas",
          ariaLabel: "Gestionar rutas favoritas",
        },
      ],
    },
    {
      id: "sensores",
      to: "/sensores",
      label: "Sensores",
      ariaLabel: "Monitorear sensores de tráfico",
      subItems: [
        {
          to: "/sensores/mapa",
          label: "Mapa de Sensores",
          ariaLabel: "Ver ubicación de sensores en mapa",
        },
        {
          to: "/sensores/estado",
          label: "Estado",
          ariaLabel: "Verificar estado de sensores",
        },
        {
          to: "/sensores/mantenimiento",
          label: "Mantenimiento",
          ariaLabel: "Programar mantenimiento de sensores",
        },
      ],
    },
    {
      id: "configuracion",
      to: "/configuracion",
      label: "Configuración",
      ariaLabel: "Configurar sistema",
      subItems: [
        {
          to: "/configuracion/usuario",
          label: "Perfil de Usuario",
          ariaLabel: "Configurar perfil de usuario",
        },
        {
          to: "/configuracion/notificaciones",
          label: "Notificaciones",
          ariaLabel: "Gestionar preferencias de notificaciones",
        },
        {
          to: "/configuracion/sistema",
          label: "Sistema",
          ariaLabel: "Configurar parámetros del sistema",
        },
      ],
    },
    {
      id: "ayuda",
      to: "/ayuda",
      label: "Ayuda",
      ariaLabel: "Obtener ayuda",
      subItems: [
        {
          to: "/ayuda/guias",
          label: "Guías de Usuario",
          ariaLabel: "Consultar guías de usuario",
        },
        {
          to: "/ayuda/faq",
          label: "Preguntas Frecuentes",
          ariaLabel: "Ver preguntas frecuentes",
        },
        {
          to: "/ayuda/contacto",
          label: "Contacto",
          ariaLabel: "Información de contacto y soporte",
        },
      ],
    },
  ];

  // Manejar hover para abrir submenús
  const handleMouseEnter = (menuId) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setOpenSubmenu(menuId);
  };

  // Manejar salida del mouse con delay
  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setOpenSubmenu(null);
    }, 150);
  };

  // Mantener submenu abierto cuando el mouse está sobre él
  const handleSubmenuMouseEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  };

  // Navegación por teclado mejorada
  const handleKeyDown = (
    e,
    menuIndex,
    isSubmenu = false,
    submenuIndex = -1
  ) => {
    const currentMenu = menuItems[menuIndex];

    switch (e.key) {
      case "Enter":
      case " ":
        e.preventDefault();
        if (!isSubmenu) {
          // Si no hay submenú abierto y tiene subitems, abrir submenu
          if (openSubmenu !== currentMenu.id && currentMenu.subItems) {
            setOpenSubmenu(currentMenu.id);
            setFocusedMenuItem(0);
          } else {
            // Navegar a la página principal
            e.target.click();
          }
        } else {
          // En submenu, navegar al enlace
          e.target.click();
        }
        break;

      case "ArrowDown":
        e.preventDefault();
        if (!isSubmenu && currentMenu.subItems) {
          setOpenSubmenu(currentMenu.id);
          setFocusedMenuItem(0);
          // Enfocar primer item del submenu
          setTimeout(() => {
            const submenu = document.querySelector(
              `[data-submenu="${currentMenu.id}"]`
            );
            const firstItem = submenu?.querySelector('[role="menuitem"]');
            firstItem?.focus();
          }, 50);
        } else if (isSubmenu) {
          const nextIndex = Math.min(
            submenuIndex + 1,
            currentMenu.subItems.length - 1
          );
          setFocusedMenuItem(nextIndex);
          const nextItem = document.querySelector(
            `[data-submenu="${currentMenu.id}"] [role="menuitem"]:nth-child(${
              nextIndex + 1
            })`
          );
          nextItem?.focus();
        }
        break;

      case "ArrowUp":
        e.preventDefault();
        if (isSubmenu) {
          if (submenuIndex > 0) {
            const prevIndex = submenuIndex - 1;
            setFocusedMenuItem(prevIndex);
            const prevItem = document.querySelector(
              `[data-submenu="${currentMenu.id}"] [role="menuitem"]:nth-child(${
                prevIndex + 1
              })`
            );
            prevItem?.focus();
          } else {
            // Volver al menu principal
            setOpenSubmenu(null);
            const mainItem = document.querySelector(
              `[data-menu="${currentMenu.id}"]`
            );
            mainItem?.focus();
          }
        }
        break;

      case "ArrowLeft":
        e.preventDefault();
        if (menuIndex > 0) {
          const prevMenu = document.querySelector(
            `[data-menu="${menuItems[menuIndex - 1].id}"]`
          );
          prevMenu?.focus();
          setOpenSubmenu(
            menuItems[menuIndex - 1].subItems ? null : openSubmenu
          );
        }
        break;

      case "ArrowRight":
        e.preventDefault();
        if (menuIndex < menuItems.length - 1) {
          const nextMenu = document.querySelector(
            `[data-menu="${menuItems[menuIndex + 1].id}"]`
          );
          nextMenu?.focus();
          setOpenSubmenu(
            menuItems[menuIndex + 1].subItems ? null : openSubmenu
          );
        }
        break;

      case "Escape":
        e.preventDefault();
        setOpenSubmenu(null);
        setFocusedMenuItem(-1);
        if (isSubmenu) {
          const mainItem = document.querySelector(
            `[data-menu="${currentMenu.id}"]`
          );
          mainItem?.focus();
        }
        break;
    }
  };

  useEffect(() => {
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

    // Cerrar submenús al hacer clic fuera
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenSubmenu(null);
        setFocusedMenuItem(-1);
      }
    };

    document.addEventListener("click", handleClickOutside);

    return () => {
      document.removeEventListener("click", handleClickOutside);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="app-layout">
      <a
        href="#main-content"
        id="skip-to-main"
        className="skip-link"
        aria-label="Saltar al contenido principal"
      >
        Ir al contenido principal
      </a>

      <AccessibilityMenu />

      <header className="header" role="banner">
        <div className="container header-inner">
          <div className="brand">
            <img
              src="/logo.png"
              alt="Logo del sistema"
              onError={(e) => (e.target.style.display = "none")}
            />
            <div>
              <h1 className="site-title">TrafiPredict</h1>
              <p className="tagline">
                Sistema inteligente de predicción vehicular
              </p>
            </div>
          </div>

          <nav
            className="nav"
            role="navigation"
            aria-label="Navegación principal"
            ref={menuRef}
          >
            <ul className="nav-list" role="menubar">
              {menuItems.map((menuItem, index) => (
                <li key={menuItem.id} role="none" className="nav-item">
                  <NavLink
                    to={menuItem.to}
                    className="nav-link"
                    role="menuitem"
                    tabIndex="0"
                    aria-label={menuItem.ariaLabel}
                    aria-haspopup={menuItem.subItems ? "true" : "false"}
                    aria-expanded={openSubmenu === menuItem.id}
                    data-menu={menuItem.id}
                    onMouseEnter={() => handleMouseEnter(menuItem.id)}
                    onMouseLeave={handleMouseLeave}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    onFocus={() => {
                      // Cerrar otros submenús cuando se enfoca un item diferente
                      if (openSubmenu && openSubmenu !== menuItem.id) {
                        setOpenSubmenu(null);
                      }
                    }}
                  >
                    {menuItem.label}
                    {menuItem.subItems && (
                      <span
                        className="submenu-indicator"
                        aria-hidden="true"
                        role="presentation"
                      >
                        ▼
                      </span>
                    )}
                  </NavLink>

                  {menuItem.subItems && openSubmenu === menuItem.id && (
                    <ul
                      className="submenu"
                      role="menu"
                      aria-label={`Submenú de ${menuItem.label}`}
                      data-submenu={menuItem.id}
                      onMouseEnter={handleSubmenuMouseEnter}
                      onMouseLeave={handleMouseLeave}
                    >
                      {menuItem.subItems.map((subItem, subIndex) => (
                        <li key={`${menuItem.id}-${subIndex}`} role="none">
                          <NavLink
                            to={subItem.to}
                            className="submenu-link"
                            role="menuitem"
                            tabIndex="0"
                            aria-label={subItem.ariaLabel}
                            onKeyDown={(e) =>
                              handleKeyDown(e, index, true, subIndex)
                            }
                            onClick={() => {
                              setOpenSubmenu(null);
                              setFocusedMenuItem(-1);
                            }}
                          >
                            {subItem.label}
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="header-controls">
            <label htmlFor="search" className="sr-only">
              Buscar en el sistema
            </label>
            <input
              id="search"
              className="search"
              placeholder="Buscar..."
              aria-label="Campo de búsqueda"
              aria-describedby="search-help"
              tabIndex="0"
            />
            <div id="search-help" className="sr-only">
              Presiona Enter para buscar
            </div>
            <label htmlFor="language-select" className="sr-only">
              Seleccionar idioma
            </label>
            <select
              id="language-select"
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
        className="main-content"
        id="main-content"
        role="main"
        tabIndex="-1"
      >
        <Outlet />
      </main>

      {/* Anuncio para estado de submenús */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="menu-status"
      >
        {openSubmenu &&
          `Submenú de ${
            menuItems.find((item) => item.id === openSubmenu)?.label
          } expandido. Use las teclas de flecha para navegar o Escape para cerrar.`}
      </div>

      <footer className="footer" role="contentinfo">
        <div className="container footer-inner">
          <div>Instituto de Transporte</div>
          <div>
            Soporte:{" "}
            <a
              href="mailto:soporte@trafi-example.org"
              aria-label="Enviar correo de soporte"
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
    </div>
  );
}
