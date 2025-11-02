# 🌐 Sistema Web Accesible - Menú de Accesibilidad

Sistema web desarrollado con **Vite + React** que incluye un menú flotante de accesibilidad completo, cumpliendo con los estándares **WCAG 2.2** niveles **A, AA y AAA**.

## ✨ Características de Accesibilidad

### Para Personas con Discapacidad Visual

#### 🔍 Baja Visión
- ✅ **Ajuste de tamaño de texto**: 80% - 200%
- ✅ **Alto contraste**: Modo de contraste aumentado
- ✅ **Escala de grises**: Para mejor legibilidad
- ✅ **Espaciado entre líneas**: Ajustable 1.0x - 2.5x
- ✅ **Espaciado entre letras**: 0px - 5px
- ✅ **Resaltado de enlaces**: Enlaces destacados con fondo amarillo

#### 🦯 Ceguera
- ✅ **Lector de pantalla integrado**: Síntesis de voz en español
- ✅ **Atributos ARIA completos**: roles, labels, live regions
- ✅ **Navegación por teclado**: 100% funcional sin mouse
- ✅ **Estructura semántica**: HTML5 semántico correcto
- ✅ **Skip links**: Saltar al contenido principal

### Para Personas con Discapacidad Auditiva

#### 🔇 Sordera e Hipoacusia
- ✅ **Contenido visual claro**: Sin dependencia de audio
- ✅ **Indicadores visuales**: Feedback visual para todas las acciones
- ✅ **Texto alternativo**: Toda la información disponible en texto
- ✅ **Contraste adecuado**: Cumple con ratios WCAG AAA (7:1)

### Características Adicionales

- 💾 **Persistencia de preferencias**: Se guardan en localStorage
- ⌨️ **Atajos de teclado**: Acceso rápido a funciones
- 📱 **Responsive**: Funciona en todos los dispositivos
- ♿ **Áreas de clic grandes**: Mínimo 44x44px (WCAG AAA)
- 🎯 **Focus visible**: Indicadores claros de foco

## 🎮 Atajos de Teclado

| Atajo | Acción |
|-------|--------|
| `Alt + A` | Abrir/Cerrar menú de accesibilidad |
| `Alt + R` | Restaurar valores predeterminados |
| `Tab` | Navegar entre elementos |
| `Enter/Space` | Activar elemento enfocado |

## 🚀 Instalación y Uso

### Requisitos Previos
- Node.js 16+ y npm

### Instalación
```bash
# Instalar dependencias
npm install
```

### Comandos Disponibles

```bash
# Desarrollo (puerto 5173 por defecto)
npm run dev

# Compilar para producción
npm run build

# Previsualizar build
npm run preview

# Lint del código
npm run lint
```

## 📋 Cumplimiento WCAG 2.2

### Nivel A ✅
- [x] 1.1.1 Contenido no textual
- [x] 2.1.1 Teclado
- [x] 2.4.1 Saltar bloques
- [x] 3.1.1 Idioma de la página
- [x] 4.1.1 Procesamiento
- [x] 4.1.2 Nombre, función, valor

### Nivel AA ✅
- [x] 1.4.3 Contraste mínimo (4.5:1)
- [x] 1.4.5 Imágenes de texto
- [x] 2.4.6 Encabezados y etiquetas
- [x] 2.4.7 Foco visible
- [x] 3.2.3 Navegación consistente
- [x] 3.3.3 Sugerencias ante errores

### Nivel AAA ✅
- [x] 1.4.6 Contraste mejorado (7:1)
- [x] 1.4.8 Presentación visual
- [x] 2.4.8 Ubicación
- [x] 2.5.5 Tamaño del objetivo (44x44px)
- [x] 3.1.2 Idioma de las partes

## 🛠️ Tecnologías Utilizadas

- **React 19** - Framework de UI
- **Vite 7** - Build tool ultrarrápido
- **Web Speech API** - Síntesis de voz
- **localStorage** - Persistencia de preferencias
- **CSS3** - Estilos modernos y accesibles

## 📁 Estructura del Proyecto

```
MenuAccesibilidad/
├── src/
│   ├── components/
│   │   ├── AccessibilityMenu.jsx    # Componente principal
│   │   └── AccessibilityMenu.css    # Estilos del menú
│   ├── App.jsx                      # Aplicación principal
│   ├── App.css                      # Estilos globales
│   └── main.jsx                     # Punto de entrada
├── public/                          # Archivos estáticos
├── index.html                       # HTML principal
├── package.json                     # Dependencias
└── vite.config.js                   # Configuración Vite
```

## 🎨 Características del Menú

### Controles Visuales
1. **Tamaño de texto** - Slider de 80% a 200%
2. **Espaciado de líneas** - 1.0x a 2.5x
3. **Espaciado de letras** - 0px a 5px
4. **Alto contraste** - Toggle on/off
5. **Escala de grises** - Toggle on/off
6. **Resaltar enlaces** - Toggle on/off

### Herramientas de Audio
7. **Lector de pantalla** - Síntesis de voz integrada
   - Pasa el mouse sobre cualquier texto para escucharlo
   - Voz en español
   - Control de velocidad optimizado

### Funciones Adicionales
- Botón de reset para valores predeterminados
- Información de atajos de teclado
- Diseño flotante no intrusivo
- Animaciones suaves (respeta prefers-reduced-motion)

## 🧪 Validación y Pruebas

### Herramientas Recomendadas
- **WAVE** - Extensión de Chrome/Firefox
- **axe DevTools** - Auditoría de accesibilidad
- **Lighthouse** - Auditoría de Chrome
- **NVDA/JAWS** - Lectores de pantalla
- **Teclado únicamente** - Prueba de navegación

### Navegadores Soportados
- ✅ Chrome/Edge 90+
- ✅ Firefox 88+
- ✅ Safari 14+

## 📝 Notas de Implementación

- Todos los elementos interactivos tienen un área mínima de 44x44px
- Contraste de color cumple con ratio 7:1 (AAA)
- Focus visible con outline de 3px dorado (#ffd700)
- Roles ARIA correctamente implementados
- Live regions para actualizaciones dinámicas
- Navegación por teclado completamente funcional

## 🤝 Contribución

Para agregar más características de accesibilidad:
1. Mantener cumplimiento WCAG 2.2
2. Probar con lectores de pantalla
3. Validar navegación por teclado
4. Verificar contrastes de color
5. Documentar cambios

## 📄 Licencia

Este proyecto es de código abierto para fines educativos.

---

**¿Necesitas ayuda?** Usa `Alt + A` para abrir el menú de accesibilidad en cualquier momento.

