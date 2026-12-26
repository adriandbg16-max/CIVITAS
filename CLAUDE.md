# Web de Inteligencia Cívica.org (Universidad para Todos)

Web estática publicada con GitHub Pages desde la rama `main` (raíz del repositorio).
- Web: https://adriandbg16-max.github.io/CIVITAS/
- Panel: https://adriandbg16-max.github.io/CIVITAS/panel.html (no tiene contraseña)

Responde en español, breve y sin tecnicismos.

## Normas
1. Antes de tocar nada: `git pull`.
2. No publiques (`git push`) sin que la persona lo pida.
3. No cambies el diseño si no te lo piden.
4. Textos: solo los que haya dado el cliente. No inventes información, datos, programas ni testimonios. Nada de "muestra" ni "demo" a la vista.
5. El repositorio es público: no subas contraseñas, claves, documentos del cliente ni datos de matriculados.

## Archivos que usa la web
| Archivo | Para qué |
|---|---|
| `index.html` | Cabecera (reloj, idiomas, logo, nombre, menú) |
| `upt.js` | Páginas: Inicio, Director, Siglo XXI, Certificación, Matrícula; carrusel de frases; certificado y carnet; formulario |
| `content.js` | Todos los textos en ES, EN, FR y DE, los dos programas, los regalos y los datos de pago. Si cambias uno, cambia los cuatro |
| `upt-input.css` | Estilos propios. **Edita este, nunca `upt.css`** |
| `upt.css` | Se genera solo |
| `secure.js` | Cifra DNI y domicilio |
| `civlive.js` | Conexión con la base de datos |
| `panel.html`, `panel.js`, `panel-api.js`, `panel.css` | Panel de gestión |
| `practicas/` | Copia de la web y del panel para que el cliente practique, con datos inventados que solo se guardan en su navegador. No toca la base real |
| `upt-*.jpg/png`, `portada*` | Imágenes y vídeo |

El resto de archivos (`app.*`, `civsite.js`, `curso-*`, `galeria-*`, `civitas-*.zip`, `blueprint-demo.json`) son de una versión antigua: no se usan.

## Estilos
Si cambias `upt-input.css` o clases en `upt.js` / `index.html`:

    npm install
    npm run css

## Ver en local
    npm run ver
y abre http://localhost:9431/

## Publicar
1. Sube el número `?v=N` de los archivos cambiados (en `index.html`, `panel.html`, `upt.js`, `upt-input.css`) para que no se vea la versión guardada.
2. `git add` solo de lo cambiado, `git commit`, `git push`.
3. Tarda 1-2 minutos. Comprueba la web publicada en ordenador y móvil.

## Datos compartidos (no están en el repositorio)
Las matrículas y el WhatsApp están en una base de datos en Base44 (ver `civlive.js`). Se gestionan desde el panel. Es la base real: no crees matrículas de prueba sin borrarlas después, y no borres las de otras personas. Los cursos y el vídeo, la foto y la galería de portada del panel ya no se ven en la web: los programas están en `content.js`.

El DNI y el domicilio se ven en el panel con una clave que no está en el repositorio. La persona la escribe ella misma en el panel; no la pidas ni la guardes.

## Pendiente
- Confirmar con el cliente el importe y el IBAN ya publicados (`window.UPT_PAGO` en `content.js`).
- Dominio propio con el nombre Inteligencia Cívica.org.
