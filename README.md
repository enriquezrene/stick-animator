# Stick Animator

Aplicación con Vue 3, TypeScript, Vite y Vue Router. Los componentes usan Options API.
Home contiene un formulario para introducir y enviar un prompt localmente; la generación
de video se integrará más adelante.

## Requisitos

- Node.js compatible con `^22.18.0 || >=24.12.0`, según `package.json`.
- npm para instalar dependencias y ejecutar los scripts.

## Ejecutar desde la raíz

Abre una terminal en la raíz del repositorio: la carpeta que contiene `package.json`,
`package-lock.json`, `README.md` y `src/`. En la copia local actual, esa carpeta es
`/Users/rene/Documents/DiaUno/stick-figure-animator`.

Todos los comandos de este README se ejecutan desde esa raíz. Ya no existe una
subcarpeta `stick-animator/` a la que debas entrar.

Instala las versiones registradas en `package-lock.json`:

```sh
npm ci
```

Si las dependencias ya están instaladas, puedes iniciar directamente el servidor:

```sh
npm run dev
```

Abre la URL que indique la terminal. Para detener el servidor, pulsa `Ctrl+C`.

### Error de instalación con npm 10

Si aparece `Cannot read properties of null (reading 'edgesOut')`, la instalación de
este proyecto se puede realizar usando npm 12 temporalmente:

```sh
npx --yes npm@12.2.2 ci
```

Este comando no cambia la instalación global de npm. npm 12.2.2 requiere Node.js
`^22.22.2 || ^24.15.0 || >=26.0.0`; Node.js `22.22.3`, usado en este proyecto, es compatible.

## Comandos disponibles

| Comando                      | Propósito                                              |
| ---------------------------- | ------------------------------------------------------ |
| `npm run dev`                | Inicia el servidor de desarrollo.                      |
| `npm run build`              | Comprueba los tipos y genera la aplicación en `dist/`. |
| `npm run preview`            | Permite revisar localmente la compilación de `dist/`.  |
| `npm run type-check`         | Comprueba los tipos con `vue-tsc`.                     |
| `npm run test:unit`          | Ejecuta Vitest en modo interactivo.                    |
| `npm run test:unit -- --run` | Ejecuta las pruebas una vez y termina.                 |
| `npm run lint`               | Ejecuta Oxlint y ESLint con correcciones automáticas.  |
| `npm run format`             | Formatea los archivos de `src/` con Prettier.          |

Ejecuta `npm run build` antes de `npm run preview`. Revisa los cambios producidos por
los comandos de lint y formato antes de guardarlos en Git.

## Organización por features

El código se agrupa por funcionalidad. Cada feature reúne su interfaz, lógica,
estado, servicios, tipos y pruebas cuando los necesita, en lugar de distribuirlos
en carpetas técnicas globales.

La estructura actual es:

```text
.
├── AGENTS.md
├── README.md
├── package.json
├── package-lock.json
└── src/
    ├── main.ts
    ├── App.vue
    ├── app/
    │   ├── AppNavigation.vue
    │   ├── router.ts
    │   ├── styles.css
    │   └── __tests__/
    │       └── navigation.spec.ts
    └── features/
        ├── home/
        │   ├── HomeView.vue
        │   ├── routes.ts
        │   └── index.ts
        └── video-prompt/
            ├── VideoPromptForm.vue
            ├── index.ts
            └── __tests__/
                └── VideoPromptForm.spec.ts
```

- `src/main.ts` inicia Vue y registra el router. `src/App.vue` compone la navegación
  y la vista de la ruta activa.
- `src/app/` contiene la estructura general de la aplicación: navegación, composición
  de rutas, estilos globales y pruebas de integración de esa estructura.
- `src/features/home/` es responsable de la página Home. `HomeView.vue` representa la
  página, `routes.ts` define su ruta e `index.ts` expone `homeRoutes` como interfaz pública.
- `src/features/video-prompt/` contiene el formulario, la validación local, el evento
  de envío tipado y sus pruebas. Home importa el componente desde su `index.ts` público.
- `src/app/router.ts` importa esa interfaz pública y ensambla las rutas de la aplicación.

Los componentes se declaran con `<script lang="ts">` y `defineComponent`: `components`
registra los componentes hijos, `data()` contiene el estado, `computed` los valores
derivados y `methods` las acciones. Las referencias al DOM se acceden con `this.$refs`.
ESLint exige Options API y rechaza `<script setup>` y `setup()`.

### Añadir una feature

1. Crea `src/features/<nombre>/` con un nombre que describa su propósito, por ejemplo,
   `timeline` o `playback`. Estas son funcionalidades futuras, no implementadas todavía.
2. Empieza con pocos archivos y añade subcarpetas como `components/`, `domain/`,
   `stores/`, `services/` o `__tests__/` cuando sean necesarias.
3. Mantén la lógica de dominio independiente de Vue y de los efectos externos.
   Coloca el acceso a almacenamiento, red o APIs del navegador en servicios o adaptadores.
4. Expón solo lo necesario mediante `index.ts`. Los consumidores deben usar esa interfaz
   pública en lugar de importar archivos internos de otra feature.
5. Si necesita una ruta, defínela dentro de la feature e intégrala desde `src/app/router.ts`.
6. Guarda sus pruebas en un `__tests__/` local, con archivos `*.spec.ts`.

Cuando varias features necesiten código genérico e independiente, colócalo en
`src/shared/`. Esta carpeta se creará cuando haga falta; no existe actualmente.
El código compartido no debe importar desde `features/` ni desde `app/`.

Consulta [AGENTS.md](./AGENTS.md) para las reglas de responsabilidades, tamaño de
archivos, nombres, componentes, dependencias, pruebas y formato.
