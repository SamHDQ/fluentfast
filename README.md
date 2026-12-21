# FluentFast

Aplicación de escritorio para Windows para aprender a entender y hablar inglés con 30 minutos al día: inmersión, repetición espaciada y práctica oral, sin gramática teórica. La interfaz está en español.

![Pantalla Hoy](docs/screenshots/hoy.png)

## Qué incluye

- **Ajustes:** tema claro u oscuro, tamaño de letra, velocidad de voz, metas diarias y claves de IA.

- **Hoy:** tres metas de 10 minutos, racha, intereses y estadísticas.
- **Oído:** 20 diálogos con palabras clicables y preguntas de comprensión.
- **Frases:** unas 380 frases y conectores con repetición espaciada y modo manos libres.
- **Hablar:** shadowing con tu micrófono, evaluación de pronunciación y roleplay; puedes mezclar español cuando te bloquees.
- **Importar:** convierte cualquier texto en inglés en una lección.
- **Mi mazo:** repaso de las palabras que guardas.

| Oído | Roleplay |
| --- | --- |
| ![Oído](docs/screenshots/oido.png) | ![Roleplay](docs/screenshots/roleplay.png) |

## Evaluación de pronunciación

Tras grabarte, **Evaluar pronunciación** transcribe tu voz con [Whisper](https://huggingface.co/Xenova/whisper-tiny.en) en tu propio PC y marca las palabras que se entendieron. La primera vez descarga el modelo (unos 40 MB) de Hugging Face; después funciona sin internet. Es una estimación de si se te entiende, no un análisis fonético.

![Evaluación de pronunciación](docs/screenshots/pronunciacion.png)

## Instalar

1. Descarga `FluentFast-Setup-x.y.z.exe` de la [última versión](https://github.com/SamHDQ/fluentfast/releases/latest).
2. Ejecútalo. El instalador **no está firmado**, así que Windows SmartScreen mostrará un aviso ("Más información" → "Ejecutar de todas formas").

Desde la versión 0.4.0 la app busca actualizaciones en GitHub al abrirse, las descarga y las instala al cerrarla.

Para que el modo manos libres lea el español, instala una voz en español en Windows (Configuración → Hora e idioma → Voz).

## IA (opcional)

El roleplay tiene tres apartados: **IA local** (con [Ollama](https://ollama.com) y un modelo como `gemma3:4b`; sin clave y sin internet), **En la app de Gemini** (sin clave; copia el escenario y abre la web de Gemini, y esa conversación no se guarda en tu progreso) y **Chat en la app** (con clave API; sin ella responde en modo simulado). Pon tu clave de Claude o Gemini en **Ajustes** (dentro de la app) o crea `%APPDATA%\FluentFast\.env`:

```
ANTHROPIC_API_KEY=tu_clave
# o bien
GEMINI_API_KEY=tu_clave
```

La clave solo la lee el proceso principal de la app.

Si usas la IA local, Ollama se cierra al salir de FluentFast y se quita del inicio de Windows (se puede desactivar en **Ajustes**).

## Privacidad

El progreso se guarda en tu PC (`%APPDATA%\FluentFast\fluentfast-data.json`). Tus grabaciones no salen del PC. La app se conecta a GitHub para buscar actualizaciones, a Hugging Face para descargar una vez el modelo de voz y, solo si configuras una clave, al proveedor de IA.

## Desarrollo

Requiere Node 22 o superior.

```powershell
npm install
npm run dev               # app en modo desarrollo
npm run typecheck
npm run validate:content  # revisa frases y diálogos
npm run build             # instalador en release/
npm run test:hidden       # prueba la app empaquetada en un escritorio oculto
npm run test:hidden -- -Stt   # incluye grabación y evaluación con micrófono falso
```

Publicar una versión: sube `version` en `package.json`, haz commit y empuja una etiqueta `vX.Y.Z`. GitHub Actions compila y publica el release.

## Licencia

[MIT](LICENSE)
