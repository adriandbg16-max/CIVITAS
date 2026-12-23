# Cómo editar la web con tu Claude

## 1. Crea tu cuenta de GitHub
1. Entra en https://github.com/signup
2. Pon tu correo, una contraseña y un nombre de usuario, y confirma el código que llega al correo.
3. Envía **tu nombre de usuario** (no la contraseña) a quien lleva la web.

## 2. Acepta la invitación
Te llegará un correo de GitHub. Pulsa «Accept invitation». También sirve entrar en https://github.com/adriandbg16-max/CIVITAS/invitations

## 3. Instala los programas
- La app de Claude: https://claude.ai/download (la pestaña «Code» necesita un plan de pago).
- Node.js, versión LTS: https://nodejs.org
- GitHub CLI: https://cli.github.com
- Solo en Windows, Git: https://git-scm.com/download/win
- En Mac, si al usar Git te pide instalar las «herramientas de línea de comandos», acepta.

## 4. Conecta tu ordenador con GitHub
Abre Terminal (Mac) o PowerShell (Windows), escribe esto y sigue los pasos en el navegador:

    gh auth login

Elige: GitHub.com → HTTPS → Yes → Login with a web browser.

## 5. Dale el proyecto a Claude
Abre la app de Claude, pestaña **Code**, elige una carpeta (por ejemplo, Documentos) y pega:

> Descarga el repositorio https://github.com/adriandbg16-max/CIVITAS en esta carpeta, lee el archivo CLAUDE.md y sigue sus normas. Instala lo necesario, enséñame la web en local y no publiques nada hasta que yo te lo diga.

Si te han pasado los documentos del cliente, arrástralos al chat y di: «Estos son los documentos del cliente».

## 6. A partir de ahí
- Otro día, abre esa misma carpeta del proyecto (CIVITAS) en la pestaña Code.
- Pide los cambios con tus palabras: «cambia este texto», «pon esta foto».
- Cuando te guste, di: «publícalo».
- Avisad antes de editar, para no hacerlo los dos a la vez.
