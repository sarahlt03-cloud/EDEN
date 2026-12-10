# EDEN para escritorio

## Probar

```bash
npm install
npm start
```

## Crear instaladores

- Mac Intel y Apple Silicon: `npm run dist:mac`
- Windows x64: `npm run dist:win`

Los paquetes se generan en `dist/`. La app mantiene los datos localmente en el ordenador y permite exportar una copia JSON desde Ajustes. Canopy todavía no tiene un importador directo; conserva una exportación original antes de cualquier migración.

La app incluye datos ficticios de demostración; no son datos migrados de Canopy. Los instaladores generados no están firmados digitalmente.
