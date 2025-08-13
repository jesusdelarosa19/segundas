<?php session_start(); ?>
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Recetas Rápidas</title>
  <link rel="stylesheet" href="assets/css/styles.css">
</head>
<body>
  <div class="bg-grid"></div>

  <header class="header">
    <div class="wrap header-inner">
      <div class="brand">
        <div class="logo">🍳</div>
        <div>
          <h1>Recetas Rápidas</h1>
          <p class="sub">Busca, ajusta porciones y guarda tus favoritas</p>
        </div>
      </div>

      <div class="controls">
        <input id="q" class="input" type="search" placeholder="Buscar (ej. pasta, pollo, 15min)">
        <label class="servings">
          Porciones:
          <input id="servings" type="number" min="1" value="1">
        </label>
        <button id="reload" class="btn">Recargar</button>
      </div>
    </div>
  </header>

  <main class="wrap">
    <section id="grid" class="grid" aria-live="polite"></section>
  </main>

  <footer class="wrap footer">
    <span id="status" class="status">
      <span class="dot"></span> Listo
    </span>
    <div class="hint">Tip: doble-clic en una tarjeta para marcar favorito ⭐ • Clic derecho para “Agregar al plan” 📅</div>
  </footer>

  <!-- Modal -->
  <dialog id="modal" class="modal">
    <div class="modal-card" role="document">
      <button class="close" id="closeModal" aria-label="Cerrar">✕</button>
      <div id="modalContent"></div>
    </div>
  </dialog>

  <!-- Spinner global -->
  <div id="spinner" class="spinner hidden" aria-hidden="true"></div>

  <script src="assets/js/app.js" defer></script>
</body>
</html>
