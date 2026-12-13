# Sebi e papà

I videogiochi che facciamo insieme, Sebi e papà. Si gioca direttamente dal browser, senza installare niente.

**Gioca qui:** https://jackofhearts68.github.io/sebi-e-papa/

| Gioco | Cos'è | Link |
|---|---|---|
| Corsa in auto | Gare in 3D su 7 circuiti, rivali che giocano sporco, garage, finale fino alla Luna. 1 o 2 giocatori (schermo diviso). | [gioca](https://jackofhearts68.github.io/sebi-e-papa/corsa-in-auto/) |
| Pix vs the Glitch | Platform a blocchi: scava, costruisci, 7 mondi, 2 boss e una modalità creativa come sorpresa finale. | [gioca](https://jackofhearts68.github.io/sebi-e-papa/pix-vs-the-glitch/) |
| Dash vs Grumbo | Arcade runner in stile anni '80 e 2000: corri, salta, schiva gli ostacoli. | [gioca](https://jackofhearts68.github.io/sebi-e-papa/dash-vs-grumbo/) |

## Come sono fatti

Ogni gioco è un solo file `index.html` dentro la sua cartella. Non ci sono immagini né suoni a parte: disegni, musica ed effetti sono creati dal codice.
Corsa in auto usa Three.js (caricato da internet), quindi serve una connessione.

## Comandi di Corsa in auto

- **Tastiera, 1 giocatore:** frecce o WASD per guidare, Shift nitro, Spazio freno a mano, C telecamera, R rimetti in pista, P pausa.
- **2 giocatori:** giocatore 1 con WASD (Shift sinistro nitro, Spazio freno a mano, C telecamera, R rimetti in pista), giocatore 2 con le frecce (Invio nitro, Shift destro freno a mano, punto telecamera, Backspace rimetti in pista).
- **iPhone e iPad:** frecce a sinistra, GAS e FRENO a destra, N nitro. Oppure, nel menu, **Sterzo: Inclinazione**: giri il telefono come un volante (il centro si regola da solo al semaforo), FRENO a sinistra, GAS a destra, con sensibilità regolabile e gas automatico opzionale. L'inclinazione funziona solo dal sito, non dal file scaricato.
- **Controller Xbox:** grilletto destro gas, sinistro freno, levetta per sterzare, A nitro, X freno a mano, Y telecamera, View rimetti in pista, Menu pausa.

## Codice di Corsa in auto

```
corsa-in-auto/
  index.html      il gioco pronto da giocare (generato, non modificarlo a mano)
  build.py        unisce i pezzi di src/ in index.html
  src/
    template.html pagina, stile e schermate
    g_head.js     import di Three.js
    logic.js      logica di gara: piste, fisica, avversari, camion, ostacoli (senza grafica)
    career.js     carriera, circuiti, rivali, garage
    g_base.js     impostazioni, testi italiano/inglese, texture
    g_world.js    terreno, cielo, pista, scenari
    g_vis.js      auto, camion, oggetti
    g_fx.js       particelle, meteo, suoni
    g_game.js     schermate, comandi, HUD, telecamere, schermo diviso
  test/
    sim_all.js    simula tutte le gare con il pilota automatico
    sim_duo.js    simula le gare a 2 giocatori
```

Dopo aver cambiato qualcosa in `src/`:

```
python3 corsa-in-auto/build.py
cd corsa-in-auto && node test/sim_all.js all
```
