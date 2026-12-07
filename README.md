# CV Digital - CV Estudio

Editor de currículums con vista previa paginada y descarga PDF, desarrollado con HTML, CSS y JavaScript. Permite actualizar datos personales, resumen profesional, experiencia laboral, formación académica, capacitación, ofimática y proyectos. También admite secciones adicionales.

## Iniciar

Necesitas Python 3.10 o posterior. No requiere instalar paquetes de Python ni usar npm.

```bash
git clone https://github.com/SONUTZ/cv_digital.git
cd cv_digital
python servidor_local.py --port 8510
```

Abre http://127.0.0.1:8510. En Windows también puedes ejecutar `INICIAR_CV.cmd`, que abre el navegador. Si la aplicación ya está ejecutándose en ese puerto, usa su dirección; para otra instancia, cambia el puerto.

El repositorio comienza con un CV vacío. Completa sus campos o pulsa **Importar** para abrir un respaldo JSON generado por CV Estudio. No se incluyen datos personales de ningún currículum.

## Funciones

- Editar información y agregar o eliminar registros en cada sección.
- Reordenar registros y secciones principales.
- Ocultar secciones o registros del PDF conservando su información.
- Crear y eliminar secciones adicionales.
- Deshacer acciones durante la sesión.
- Actualizar fotografía, elegir si se incluye y personalizar color y tamaño de texto.
- Vista previa con la misma distribución de páginas usada al generar el PDF.
- Descargar PDF A4 con texto seleccionable, fuentes incrustadas y enlaces válidos.
- Guardado automático en el navegador y descarga/importación de respaldos JSON.

**Guardar copia** descarga el JSON editable. **Descargar PDF** produce la versión para compartir. El PDF no reemplaza al respaldo editable. No se importan automáticamente DOCX ni PDF.

## Guardado y datos

Las ediciones se almacenan en localStorage del navegador actual. No hay sincronización entre dispositivos ni base de datos remota. Borrar los datos del navegador o usar navegación privada puede eliminar los cambios: conserva respaldos con **Guardar copia**.

Si quieres cargar un respaldo inicial al abrir una instancia local, guárdalo en una carpeta privada y ejecútalo así:

```bash
python servidor_local.py --datos private/mi_cv.json --port 8510
```

La ruta local `/api/seed` solo lee ese archivo inicial. No guarda las ediciones realizadas en el navegador. La carpeta `private/`, los documentos personales y la configuración de alojamiento están excluidos de Git.

## Estructura

```text
dist/
  index.html           Interfaz
  styles.css           Diseño adaptable a escritorio y móvil
  app.js               Edición, navegación y guardado local
  cv-core.js           Modelo de datos, validación y maquetación PDF
  assets/              jsPDF y fuentes con sus licencias
servidor_local.py      Servidor local, enlazado a 127.0.0.1
INICIAR_CV.cmd         Inicio en Windows
verificar_integridad.py
MANIFEST_SHA256.json
```

Las bibliotecas y fuentes están incluidas: la aplicación no depende de CDN ni descarga fuentes externas. Para distribuir solo los archivos estáticos, sirve el contenido de `dist/`; los visitantes pueden comenzar con un CV vacío o importar un respaldo en su navegador.

## Verificación

```bash
python verificar_integridad.py
node --check dist/app.js
node --check dist/cv-core.js
```

Node es opcional y solo se utiliza en las comprobaciones de sintaxis. La implementación se comprobó con un CV de dos páginas, acentos, texto extraíble, contenido largo, fotografía opcional, exclusión de registros, fechas invertidas y respaldos incompatibles. El PDF fue renderizado e inspeccionado. La aplicación se abrió en Chrome y en el navegador integrado de Visual Studio Code.

## Dependencias y licencias

- [jsPDF 4.2.1](https://github.com/parallax/jsPDF), licencia en `dist/assets/JSPDF-LICENSE.txt`.
- Fuentes Bitstream Vera, licencia en `dist/assets/FONT-LICENSE.txt`.

La documentación de instalación corresponde al código de este repositorio. No se publica el currículum, su fotografía ni sus respaldos personales.
