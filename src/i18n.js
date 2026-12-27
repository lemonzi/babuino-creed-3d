// Lightweight Zero-Dependency Internationalization (EN / CA / ES)
// for "Canopy Runner: Babuino — Ruins of the Four Rivers" v2.0 — ES Module, zero external deps, zero emojis.

const STORAGE_KEY = 'babuino_creed_lang';
const SUPPORTED = Object.freeze(['en', 'ca', 'es']);
const ROMANS = Object.freeze(['I', 'II', 'III', 'IV', 'V']);

const LANG_META = Object.freeze({
  en: Object.freeze({ code: 'en', short: 'EN', label: 'English' }),
  ca: Object.freeze({ code: 'ca', short: 'CA', label: 'Català' }),
  es: Object.freeze({ code: 'es', short: 'ES', label: 'Español' })
});

const STRINGS = Object.freeze({
  en: Object.freeze({
    docTitle: 'Canopy Runner: Babuino',

    'lang.selectorAria': 'Select Language',

    'title.screenAria': 'Title Screen',
    'title.main': 'CANOPY RUNNER: BABUINO',
    'title.subtitle': 'RUINS OF THE FOUR RIVERS',
    'title.selectSequenceAria': 'Select Chapter',
    'title.repertoireKicker': '7-MOVE SUN-RUNNER PARKOUR REPERTOIRE',
    'title.enterAnimus': 'BEGIN THE RUN',
    'title.installApp': 'INSTALL APP',
    'title.portraitTip': 'Tip: Rotate to landscape for panoramic handheld view',

    'controls.move3d': 'Move 3D',
    'controls.jumpMantle': 'Jump/Mantle',
    'controls.sevenMoves': '7 Parkour Moves',
    'controls.smartVault': 'Smart Vault',
    'controls.orbitZoom': 'Orbit & Zoom',
    'controls.cameraToggle': '3D Chase/Side Cam',
    'controls.eagleVision': 'Canopy Sight',
    'controls.synchronize': 'Summit Call',
    'controls.mute': 'Mute',
    'controls.restart': 'Restart',
    'controls.desktopHeading': 'KEYBOARD + MOUSE',
    'controls.gamepadHeading': 'GAMEPAD (XBOX / PS / STEAM DECK)',
    'controls.gpMove': 'Move 3D',
    'controls.gpOrbit': 'Orbit Cam',
    'controls.gpMoves': '7 Parkour Moves',
    'controls.gpPause': 'Guide / Pause',
    'controls.titleGamepadHint': 'Gamepad Ready',

    'hud.sync': 'SPIRIT',
    'hud.flow': 'FLOW',
    'hud.syncAria': 'Runner Spirit {health} of {maxHealth}',
    'hud.feathersTitle': 'Sun Talismans',
    'hud.movesCount': '{done}/{total} MOVES',
    'hud.flowScore': 'FLOW SCORE',
    'hud.camTagChase': '3D',
    'hud.camTagSide': 'SID',
    'hud.camChaseTitle': 'Camera Mode: 3D Chase (TAB)',
    'hud.camSideTitle': 'Camera Mode: 3D Side (TAB)',
    'hud.eagleBtnTitle': 'Canopy Sight (E)',
    'hud.muteBtnTitle': 'Toggle Audio Mute (M)',
    'hud.pauseBtnTitle': 'Sun-Stone Guide & Pause (P)',
    'hud.parkourMovesAria': 'Parkour Moves',
    'hud.moveAria': '{name} (Key {key})',
    'hud.moveLockedAria': '{name} — Sealed. Reach a Solar Shrine to awaken.',
    'hud.moveLockedTitle': 'Reach Solar Shrine to Awaken',
    'hud.codexTile': 'GUIDE',
    'hud.codexTileAria': 'Open Sun-Stone Guide and Pause',

    'prompt.vpLeap': 'Beacon Lit · Dive Forward for Canopy Plunge',
    'prompt.vpSync': 'Press [F] for Summit Call · Canopy Plunge',
    'prompt.vpSyncGamepad': 'Press [Y] for Summit Call · Canopy Plunge',
    'prompt.vaultReady': 'Vault Ready: [3] Kong · [7] Thief · [4] Reverse',
    'prompt.vaultReadyGamepad': 'Vault Ready: [B] Smart Vault · [RB] Kong · [RT] Thief',

    'tutorial.kicker': 'SOLAR SHRINE AWAKENED',
    'tutorial.aria': 'Sun-Runner Technique Briefing',

    'lore.kicker': 'SUN-STONE INSCRIPTION',

    'brief.screenAria': 'Chapter Briefing',
    'brief.kicker': 'SUN-STONE CHRONICLES',
    'brief.beginMemory': 'BEGIN THE RUN',
    'brief.skipHint': 'Press SPACE, ENTER, or Gamepad [A] to bound into the canopy',
    'brief.backTitle': 'TITLE',

    'touch.controlsAria': '3D Multi-Touch Controls',
    'touch.joystickAria': 'Virtual 360 Analog Joystick',
    'touch.actionsAria': 'Right-Thumb Actions',
    'touch.sync': 'CALL',
    'touch.syncAria': 'Sound Summit Call at Sky Perch',
    'touch.vault': 'VAULT',
    'touch.vaultAria': 'Smart Vault',
    'touch.jump': 'JUMP',
    'touch.jumpAria': 'Jump and Mantle',

    'pause.heading': 'SUN-STONE GUIDE',
    'pause.memoryPaused': 'RUN PAUSED · {seq}',
    'pause.switchSequence': 'Switch Chapter:',
    'pause.unlockAll': 'Unlock All Moves (Free-Run)',
    'pause.unlockAllOn': 'ON',
    'pause.unlockAllOff': 'OFF',
    'pause.unlockAllHint': 'Awakens all 7 moves immediately in Chapter I',
    'pause.codexLocked': 'SHRINE SEALED',
    'pause.resume': 'RESUME RUN',
    'pause.restart': 'RESTART CHAPTER',
    'pause.titleScreen': 'TITLE SCREEN',

    'complete.heading': 'CHAPTER COMPLETE',
    'complete.finaleHeading': 'SUN-RUNNER OF THE FOUR RIVERS',
    'complete.epilogueKicker': 'CHRONICLE EPILOGUE',
    'complete.syncGrade': 'FLOW RANK',
    'complete.maxCombo': 'MAX FLOW',
    'complete.feathers': 'TALISMANS',
    'complete.parkourMastery': 'PARKOUR MASTERY',
    'complete.masteryGridKicker': '7-MOVE PARKOUR MASTERY GRID',
    'complete.mastered': 'MASTERED',
    'complete.unperformed': 'UNPERFORMED',
    'complete.nextSequence': 'NEXT CHAPTER',
    'complete.replaySequence': 'REPLAY CHAPTER',
    'complete.memoryComplete': 'Chapter Complete',

    'rotate.aria': 'Rotate Device to Landscape',
    'rotate.title': 'ROTATE TO LANDSCAPE',
    'rotate.subtitle': 'Panoramic handheld view gives full 3D visibility with dual-thumb parkour controls.',
    'rotate.dismiss': 'Play in Portrait Anyway',

    'webgl.unavailable': 'WebGL graphics are unavailable or disabled in this browser session. You can launch the ultra-fast 2D Canvas edition immediately with full 7-move parkour and zero WebGL requirements.',
    'webgl.play2d': 'PLAY 2D CANOPY EDITION',

    'callout.perfectVault': 'PERFECT VAULT',
    'callout.moveLockedTitle': 'TECHNIQUE SEALED',
    'callout.moveLockedSub': 'Reach the glowing Solar Shrine ahead to awaken it',
    'callout.featherTitle': 'SUN TALISMAN CLAIMED',
    'callout.featherSubCount': 'Talisman {collected} / {total} · +250 FLOW',
    'callout.featherSub': 'Golden Sun Talisman · +250 FLOW',
    'callout.checkpointTitle': 'WAYSTONE KINDLED',
    'callout.checkpointSub': 'Trail checkpoint anchored in golden moss',
    'callout.eagleOnTitle': 'CANOPY SIGHT ACTIVE',
    'callout.eagleOffTitle': 'CANOPY SIGHT FADING',
    'callout.eagleOnSub': 'Vaults in gold · Ledges in jade · Threats in coral',
    'callout.eagleOffSub': 'Returning to sunlit rainforest spectrum',
    'callout.syncTitle': 'SKY PERCH AWAKENED',
    'callout.syncSub': 'Leap forward off the perch into the flower bed below!',
    'callout.leapTitle': 'CANOPY PLUNGE',
    'callout.leapSub': 'Bound with the sun · Land where the blossoms wait',
    'callout.desyncTitle': 'SLIPPED · REWINDING',
    'callout.desyncSub': 'Returning to the last kindled waystone...',
    'callout.camChaseTitle': '3D CHASE CAMERA',
    'callout.camSideTitle': '3D SIDE CAMERA',
    'callout.camChaseSub': 'Drag mouse or R-Stick to orbit · Wheel to zoom',
    'callout.camSideSub': 'Profile canyon framing · Press TAB or R3 to toggle',
    'callout.startFallbackSub': 'Awaken all 7 parkour moves & reach the Sky Perch',
    'callout.gamepadConnectedTitle': 'GAMEPAD CONNECTED',
    'callout.gamepadConnectedSub': 'L-Stick move · R-Stick orbit · A jump · B vault · X/LB/RB/Y/LT/RT moves'
  }),

  ca: Object.freeze({
    docTitle: 'Corredor del Dossel: Babuí',

    'lang.selectorAria': 'Seleccionar idioma',

    'title.screenAria': 'Pantalla de títol',
    'title.main': 'CORREDOR DEL DOSSEL: BABUÍ',
    'title.subtitle': 'RUÏNES DELS QUATRE RIUS',
    'title.selectSequenceAria': 'Seleccionar capítol',
    'title.repertoireKicker': 'REPERTORI DE 7 MOVIMENTS DEL CORREDOR SOLAR',
    'title.enterAnimus': 'INICIAR LA CURSA',
    'title.installApp': 'INSTAL·LAR APP',
    'title.portraitTip': 'Consell: Gira el dispositiu en horitzontal per a la vista panoràmica',

    'controls.move3d': 'Moure en 3D',
    'controls.jumpMantle': 'Saltar/Grimpar',
    'controls.sevenMoves': '7 Moviments',
    'controls.smartVault': 'Vault intel·ligent',
    'controls.orbitZoom': 'Orbitar i Zoom',
    'controls.cameraToggle': 'Càmera 3D/Lateral',
    'controls.eagleVision': 'Visió del Dossel',
    'controls.synchronize': 'Crida del Cim',
    'controls.mute': 'Silenciar',
    'controls.restart': 'Reiniciar',
    'controls.desktopHeading': 'TECLAT + RATOLÍ',
    'controls.gamepadHeading': 'COMANDAMENT (XBOX / PS / STEAM DECK)',
    'controls.gpMove': 'Moure en 3D',
    'controls.gpOrbit': 'Orbitar Càm.',
    'controls.gpMoves': '7 Moviments',
    'controls.gpPause': 'Guia / Pausa',
    'controls.titleGamepadHint': 'Comandament actiu',

    'hud.sync': 'ESPERIT',
    'hud.flow': 'FLUX',
    'hud.syncAria': 'Esperit del corredor {health} de {maxHealth}',
    'hud.feathersTitle': 'Talismans Solars',
    'hud.movesCount': '{done}/{total} MOVS',
    'hud.flowScore': 'PUNTUACIÓ',
    'hud.camTagChase': '3D',
    'hud.camTagSide': 'LAT',
    'hud.camChaseTitle': 'Mode de càmera: 3D Persecució (TAB)',
    'hud.camSideTitle': 'Mode de càmera: 3D Lateral (TAB)',
    'hud.eagleBtnTitle': 'Visió del Dossel (E)',
    'hud.muteBtnTitle': 'Silenciar àudio (M)',
    'hud.pauseBtnTitle': 'Guia de Pedra Solar i Pausa (P)',
    'hud.parkourMovesAria': 'Moviments de Parkour',
    'hud.moveAria': '{name} (Tecla {key})',
    'hud.moveLockedAria': '{name} — Segellat. Arriba a un Santuari Solar per despertar-lo.',
    'hud.moveLockedTitle': 'Arriba al Santuari Solar per despertar-lo',
    'hud.codexTile': 'GUIA',
    'hud.codexTileAria': 'Obrir la Guia de Pedra Solar i Pausa',

    'prompt.vpLeap': 'Far Encès · Llança’t endavant per al Salt del Dossel',
    'prompt.vpSync': 'Prem [F] per a la Crida del Cim · Salt del Dossel',
    'prompt.vpSyncGamepad': 'Prem [Y] per a la Crida del Cim · Salt del Dossel',
    'prompt.vaultReady': 'Vault a punt: [3] Kong · [7] Thief · [4] Reverse',
    'prompt.vaultReadyGamepad': 'Vault a punt: [B] Intel·ligent · [RB] Kong · [RT] Thief',

    'tutorial.kicker': 'SANTUARI SOLAR DESPERTAT',
    'tutorial.aria': 'Guia de tècnica del Corredor Solar',

    'lore.kicker': 'INSCRIPCIÓ SOLAR',

    'brief.screenAria': 'Resum del capítol',
    'brief.kicker': 'CRÒNIQUES DE PEDRA SOLAR',
    'brief.beginMemory': 'INICIAR LA CURSA',
    'brief.skipHint': 'Prem ESPAI, RETORN o [A] al comandament per saltar al dossel',
    'brief.backTitle': 'TÍTOL',

    'touch.controlsAria': 'Controls multitàctils 3D',
    'touch.joystickAria': 'Joystick analògic virtual 360',
    'touch.actionsAria': 'Accions del polze dret',
    'touch.sync': 'CRIDA',
    'touch.syncAria': 'Fer la Crida del Cim al Mirador del Cel',
    'touch.vault': 'BOT',
    'touch.vaultAria': 'Vault intel·ligent',
    'touch.jump': 'SALT',
    'touch.jumpAria': 'Saltar i grimpar',

    'pause.heading': 'GUIA DE PEDRA SOLAR',
    'pause.memoryPaused': 'CURSA EN PAUSA · {seq}',
    'pause.switchSequence': 'Canviar capítol:',
    'pause.unlockAll': 'Desbloquejar Tots els Moviments (Lliure)',
    'pause.unlockAllOn': 'ACTIU',
    'pause.unlockAllOff': 'INACTIU',
    'pause.unlockAllHint': 'Desperta els 7 moviments a l’instant al Capítol I',
    'pause.codexLocked': 'SANTUARI SEGELLAT',
    'pause.resume': 'REPRENDRE CURSA',
    'pause.restart': 'REINICIAR CAPÍTOL',
    'pause.titleScreen': 'PANTALLA DE TÍTOL',

    'complete.heading': 'CAPÍTOL COMPLETAT',
    'complete.finaleHeading': 'CORREDOR SOLAR DELS QUATRE RIUS',
    'complete.epilogueKicker': 'EPÍLEG DE CRÒNICA',
    'complete.syncGrade': 'RANG FLUX',
    'complete.maxCombo': 'FLUX MÀX',
    'complete.feathers': 'TALISMANS',
    'complete.parkourMastery': 'DOMINI PARKOUR',
    'complete.masteryGridKicker': 'DOMINI DELS 7 MOVIMENTS DE PARKOUR',
    'complete.mastered': 'DOMINAT',
    'complete.unperformed': 'PENDENT',
    'complete.nextSequence': 'CAPÍTOL SEGÜENT',
    'complete.replaySequence': 'REPETIR CAPÍTOL',
    'complete.memoryComplete': 'Capítol completat',

    'rotate.aria': 'Gira el dispositiu en horitzontal',
    'rotate.title': 'GIRA EN HORITZONTAL',
    'rotate.subtitle': 'La vista panoràmica ofereix visibilitat 3D completa amb controls tàctils a dos polzes.',
    'rotate.dismiss': 'Jugar en vertical igualment',

    'webgl.unavailable': 'Els gràfics WebGL no estan disponibles o estan desactivats en aquest navegador. Pots obrir ara mateix l’edició 2D Canvas ultraràpida amb els 7 moviments de parkour i sense requisits WebGL.',
    'webgl.play2d': 'JUGAR EDICIÓ 2D DEL DOSSEL',

    'callout.perfectVault': 'VAULT PERFECTE',
    'callout.moveLockedTitle': 'TÈCNICA SEGELLADA',
    'callout.moveLockedSub': 'Arriba al Santuari Solar brillant per despertar-la',
    'callout.featherTitle': 'TALISMÀ SOLAR RECOLLIT',
    'callout.featherSubCount': 'Talismà {collected} / {total} · +250 FLUX',
    'callout.featherSub': 'Talismà Solar Daurat · +250 FLUX',
    'callout.checkpointTitle': 'FITA SOLAR ENCESA',
    'callout.checkpointSub': 'Punt del camí ancorat entre molsa daurada',
    'callout.eagleOnTitle': 'VISIÓ DEL DOSSEL ACTIVA',
    'callout.eagleOffTitle': 'VISIÓ DEL DOSSEL ESBAÏNT-SE',
    'callout.eagleOnSub': 'Vaults en or · Cornises en jade · Amenaces en corall',
    'callout.eagleOffSub': 'Tornant a la llum daurada de la selva',
    'callout.syncTitle': 'MIRADOR DEL CEL DESPERTAT',
    'callout.syncSub': 'Salta endavant des del mirador cap al llit de flors!',
    'callout.leapTitle': 'SALT DEL DOSSEL',
    'callout.leapSub': 'Corre amb el sol · Aterra on esperen els pètals',
    'callout.desyncTitle': 'LLISCAT · REPRENENT',
    'callout.desyncSub': 'Tornant a l’última fita solar encesa...',
    'callout.camChaseTitle': 'CÀMERA 3D PERSECUCIÓ',
    'callout.camSideTitle': 'CÀMERA 3D LATERAL',
    'callout.camChaseSub': 'Arrossega el ratolí o Stick D per orbitar · Roda per zoom',
    'callout.camSideSub': 'Enquadrament lateral del congost · Prem TAB o R3 per canviar',
    'callout.startFallbackSub': 'Desperta els 7 moviments de parkour i arriba al Mirador del Cel',
    'callout.gamepadConnectedTitle': 'COMANDAMENT CONNECTAT',
    'callout.gamepadConnectedSub': 'Stick E mou · Stick D orbita · A salt · B vault · X/LB/RB/Y/LT/RT movs'
  }),

  es: Object.freeze({
    docTitle: 'Corredor del Dosel: Babuino',

    'lang.selectorAria': 'Seleccionar idioma',

    'title.screenAria': 'Pantalla de título',
    'title.main': 'CORREDOR DEL DOSEL: BABUINO',
    'title.subtitle': 'RUINAS DE LOS CUATRO RÍOS',
    'title.selectSequenceAria': 'Seleccionar capítulo',
    'title.repertoireKicker': 'REPERTORIO DE 7 MOVIMIENTOS DEL CORREDOR SOLAR',
    'title.enterAnimus': 'INICIAR LA CARRERA',
    'title.installApp': 'INSTALAR APP',
    'title.portraitTip': 'Consejo: Gira el dispositivo en horizontal para vista panorámica',

    'controls.move3d': 'Mover en 3D',
    'controls.jumpMantle': 'Saltar/Trepar',
    'controls.sevenMoves': '7 Movimientos',
    'controls.smartVault': 'Vault inteligente',
    'controls.orbitZoom': 'Orbitar y Zoom',
    'controls.cameraToggle': 'Cámara 3D/Lateral',
    'controls.eagleVision': 'Visión del Dosel',
    'controls.synchronize': 'Llamada Cumbre',
    'controls.mute': 'Silenciar',
    'controls.restart': 'Reiniciar',
    'controls.desktopHeading': 'TECLADO + RATÓN',
    'controls.gamepadHeading': 'MANDO (XBOX / PS / STEAM DECK)',
    'controls.gpMove': 'Mover en 3D',
    'controls.gpOrbit': 'Orbitar Cám.',
    'controls.gpMoves': '7 Movimientos',
    'controls.gpPause': 'Guía / Pausa',
    'controls.titleGamepadHint': 'Mando compatible',

    'hud.sync': 'ESPÍRITU',
    'hud.flow': 'FLUJO',
    'hud.syncAria': 'Espíritu del corredor {health} de {maxHealth}',
    'hud.feathersTitle': 'Talismanes Solares',
    'hud.movesCount': '{done}/{total} MOVS',
    'hud.flowScore': 'PUNTUACIÓN',
    'hud.camTagChase': '3D',
    'hud.camTagSide': 'LAT',
    'hud.camChaseTitle': 'Modo de cámara: 3D Persecución (TAB)',
    'hud.camSideTitle': 'Modo de cámara: 3D Lateral (TAB)',
    'hud.eagleBtnTitle': 'Visión del Dosel (E)',
    'hud.muteBtnTitle': 'Silenciar audio (M)',
    'hud.pauseBtnTitle': 'Guía de Piedra Solar y Pausa (P)',
    'hud.parkourMovesAria': 'Movimientos de Parkour',
    'hud.moveAria': '{name} (Tecla {key})',
    'hud.moveLockedAria': '{name} — Sellado. Alcanza un Santuario Solar para despertarlo.',
    'hud.moveLockedTitle': 'Alcanza el Santuario Solar para despertarlo',
    'hud.codexTile': 'GUÍA',
    'hud.codexTileAria': 'Abrir la Guía de Piedra Solar y Pausa',

    'prompt.vpLeap': 'Faro Encendido · Lánzate adelante para el Salto del Dosel',
    'prompt.vpSync': 'Pulsa [F] para Llamada de la Cumbre · Salto del Dosel',
    'prompt.vpSyncGamepad': 'Pulsa [Y] para Llamada de la Cumbre · Salto del Dosel',
    'prompt.vaultReady': 'Vault listo: [3] Kong · [7] Thief · [4] Reverse',
    'prompt.vaultReadyGamepad': 'Vault listo: [B] Inteligente · [RB] Kong · [RT] Thief',

    'tutorial.kicker': 'SANTUARIO SOLAR DESPERTADO',
    'tutorial.aria': 'Guía de técnica del Corredor Solar',

    'lore.kicker': 'INSCRIPCIÓN SOLAR',

    'brief.screenAria': 'Resumen del capítulo',
    'brief.kicker': 'CRÓNICAS DE PIEDRA SOLAR',
    'brief.beginMemory': 'INICIAR LA CARRERA',
    'brief.skipHint': 'Pulsa ESPACIO, ENTER o [A] en mando para saltar al dosel',
    'brief.backTitle': 'TÍTULO',

    'touch.controlsAria': 'Controles multitáctiles 3D',
    'touch.joystickAria': 'Joystick analógico virtual 360',
    'touch.actionsAria': 'Acciones del pulgar derecho',
    'touch.sync': 'LLAMA',
    'touch.syncAria': 'Hacer la Llamada de la Cumbre en el Mirador del Cielo',
    'touch.vault': 'PASO',
    'touch.vaultAria': 'Vault inteligente',
    'touch.jump': 'SALTO',
    'touch.jumpAria': 'Saltar y trepar',

    'pause.heading': 'GUÍA DE PIEDRA SOLAR',
    'pause.memoryPaused': 'CARRERA EN PAUSA · {seq}',
    'pause.switchSequence': 'Cambiar capítulo:',
    'pause.unlockAll': 'Desbloquear Todos los Movimientos (Libre)',
    'pause.unlockAllOn': 'ACTIVO',
    'pause.unlockAllOff': 'INACTIVO',
    'pause.unlockAllHint': 'Despierta los 7 movimientos al instante en el Capítulo I',
    'pause.codexLocked': 'SANTUARIO SELLADO',
    'pause.resume': 'REANUDAR CARRERA',
    'pause.restart': 'REINICIAR CAPÍTULO',
    'pause.titleScreen': 'PANTALLA DE TÍTULO',

    'complete.heading': 'CAPÍTULO COMPLETADO',
    'complete.finaleHeading': 'CORREDOR SOLAR DE LOS CUATRO RÍOS',
    'complete.epilogueKicker': 'EPÍLOGO DE CRÓNICA',
    'complete.syncGrade': 'RANGO FLUJO',
    'complete.maxCombo': 'FLUJO MÁX',
    'complete.feathers': 'TALISMANES',
    'complete.parkourMastery': 'MAESTRÍA PARKOUR',
    'complete.masteryGridKicker': 'MAESTRÍA DE LOS 7 MOVIMIENTOS DE PARKOUR',
    'complete.mastered': 'DOMINADO',
    'complete.unperformed': 'PENDIENTE',
    'complete.nextSequence': 'SIGUIENTE CAPÍTULO',
    'complete.replaySequence': 'REPETIR CAPÍTULO',
    'complete.memoryComplete': 'Capítulo completado',

    'rotate.aria': 'Gira el dispositivo en horizontal',
    'rotate.title': 'GIRA EN HORIZONTAL',
    'rotate.subtitle': 'La vista panorámica ofrece visibilidad 3D completa con controles táctiles a dos pulgares.',
    'rotate.dismiss': 'Jugar en vertical de todos modos',

    'webgl.unavailable': 'Los gráficos WebGL no están disponibles o están desactivados en este navegador. Puedes abrir de inmediato la edición 2D Canvas ultrarrápida con los 7 movimientos de parkour y sin requisitos WebGL.',
    'webgl.play2d': 'JUGAR EDICIÓN 2D DEL DOSEL',

    'callout.perfectVault': 'VAULT PERFECTO',
    'callout.moveLockedTitle': 'TÉCNICA SELLADA',
    'callout.moveLockedSub': 'Alcanza el Santuario Solar brillante para despertarla',
    'callout.featherTitle': 'TALISMÁN SOLAR RECOGIDO',
    'callout.featherSubCount': 'Talismán {collected} / {total} · +250 FLUJO',
    'callout.featherSub': 'Talismán Solar Dorado · +250 FLUJO',
    'callout.checkpointTitle': 'HITO SOLAR ENCENDIDO',
    'callout.checkpointSub': 'Ancla de sendero fijada en musgo dorado',
    'callout.eagleOnTitle': 'VISIÓN DEL DOSEL ACTIVA',
    'callout.eagleOffTitle': 'VISIÓN DEL DOSEL DESVANECIÉNDOSE',
    'callout.eagleOnSub': 'Vaults en oro · Cornisas en jade · Amenazas en coral',
    'callout.eagleOffSub': 'Volviendo a la luz dorada de la selva',
    'callout.syncTitle': 'MIRADOR DEL CIELO DESPERTADO',
    'callout.syncSub': '¡Salta adelante desde el mirador hacia el lecho de flores!',
    'callout.leapTitle': 'SALTO DEL DOSEL',
    'callout.leapSub': 'Corre con el sol · Aterriza donde esperan los pétalos',
    'callout.desyncTitle': 'RESBALÓN · RETOMANDO',
    'callout.desyncSub': 'Volviendo al último hito solar encendido...',
    'callout.camChaseTitle': 'CÁMARA 3D PERSECUCIÓN',
    'callout.camSideTitle': 'CÁMARA 3D LATERAL',
    'callout.camChaseSub': 'Arrastra el ratón o Stick D para orbitar · Rueda para zoom',
    'callout.camSideSub': 'Encuadre lateral del desfiladero · Pulsa TAB o R3 para cambiar',
    'callout.startFallbackSub': 'Despierta los 7 movimientos de parkour y alcanza el Mirador del Cielo',
    'callout.gamepadConnectedTitle': 'MANDO CONECTADO',
    'callout.gamepadConnectedSub': 'Stick I mueve · Stick D orbita · A salto · B vault · X/LB/RB/Y/LT/RT movs'
  })
});

// 7 Universal Parkour Moves — keep core move names recognizable across EN/CA/ES,
// while translating original Sun-Runner Titles, Guide Descriptions, and Progressive Tutorial Tips idiomatically.
const MOVE_TEXT = Object.freeze({
  en: Object.freeze({
    frontflip: Object.freeze({
      name: 'Front Flip',
      shortName: 'Front Flip',
      creedTitle: 'Sunburst Roll',
      description: 'Momentum-preserving forward somersault that clears jungle briars and slips cleanly beneath low carved limestone archways.',
      tutorialTip: 'Press [1 / Z] while running to clear thorn briars or tuck cleanly beneath low carved stone archways.'
    }),
    sideflip: Object.freeze({
      name: 'Side Flip',
      shortName: 'Side Flip',
      creedTitle: 'Canopy Barrel',
      description: 'Tight 3D lateral barrel-roll tuck built to weave past bronze canyon spikes and snap onto narrow viaduct perches.',
      tutorialTip: 'Press [2 / X] to carve a tight lateral barrel-roll through briar lanes and stone pillar slaloms.'
    }),
    kong: Object.freeze({
      name: 'Kong',
      shortName: 'Kong',
      creedTitle: 'Primate Surge',
      description: 'Explosive Superman dive-vault driving both hands off sun-draped stone blocks to catapult across wide river chasms.',
      tutorialTip: 'Press [3 / K] or [SHIFT / Q] at sun-draped vault blocks to catapult across wide jungle chasms.'
    }),
    reverse: Object.freeze({
      name: 'Reverse',
      shortName: 'Reverse',
      creedTitle: 'Whirlwind Vault',
      description: '360-degree backward-sweeping vault delivering towering vertical lift onto upper aqueduct arches and limestone terraces.',
      tutorialTip: 'Press [4 / R] near a vault block to spin skyward onto elevated stone balconies.'
    }),
    gainer: Object.freeze({
      name: 'Gainer',
      shortName: 'Gainer',
      creedTitle: 'Moon-Kick Arc',
      description: 'Forward-soaring moon-kick aerial carving a blazing amber arc across sunlit waterfall gorges.',
      tutorialTip: 'Press [5 / G] at cliff edges to soar forward across deep waterfall gaps in a blazing arc.'
    }),
    cork: Object.freeze({
      name: 'Cork',
      shortName: 'Cork',
      creedTitle: 'Solar Helix',
      description: 'Master-tier off-axis twisting corkscrew trailing a twin jade-and-gold solar helix at peak flow score.',
      tutorialTip: 'Press [6 / C] to unleash a twisting corkscrew with peak height, hangtime, and flow multiplier.'
    }),
    thief: Object.freeze({
      name: 'Thief',
      shortName: 'Thief',
      creedTitle: 'Phantom Stride',
      description: 'Silky legs-first speed vault with a razor-low trajectory that skims under low stone lintels at blistering pace.',
      tutorialTip: 'Press [7 / T] approaching a rail or low stone lintel to skim cleanly underneath at full speed.'
    })
  }),

  ca: Object.freeze({
    frontflip: Object.freeze({
      name: 'Front Flip',
      shortName: 'Front Flip',
      creedTitle: 'Rodolament Solar',
      description: 'Mortal endavant que conserva l’impuls, supera els esbarzers de la selva i passa net sota arcs baixos de pedra calcària.',
      tutorialTip: 'Prem [1 / Z] corrent per saltar esbarzers o colar-te net sota arcs baixos de pedra.'
    }),
    sideflip: Object.freeze({
      name: 'Side Flip',
      shortName: 'Side Flip',
      creedTitle: 'Tonel del Dossel',
      description: 'Gir lateral compacte en 3D pensat per esquivar pues de bronze del congost i aterrar en cornises estretes.',
      tutorialTip: 'Prem [2 / X] per traçar un gir lateral precís entre pues i columnes de pedra.'
    }),
    kong: Object.freeze({
      name: 'Kong',
      shortName: 'Kong',
      creedTitle: 'Impuls Primat',
      description: 'Salt explosiu en planxa impulsant-se amb totes dues mans sobre blocs de pedra solars per creuar abismes del riu.',
      tutorialTip: 'Prem [3 / K] o [SHIFT / Q] als blocs marcats per catapultar-te sobre grans abismes de la selva.'
    }),
    reverse: Object.freeze({
      name: 'Reverse',
      shortName: 'Reverse',
      creedTitle: 'Vault Remolí',
      description: 'Vault giratori de 360 graus d’esquena que eleva amb potència cap als arcs superiors dels viaductes i terrasses.',
      tutorialTip: 'Prem [4 / R] prop d’un bloc de vault per elevar-te fins a balcons alts de pedra.'
    }),
    gainer: Object.freeze({
      name: 'Gainer',
      shortName: 'Gainer',
      creedTitle: 'Arc de Lluna',
      description: 'Mortal enrere avançant amb puntada lunar que dibuixa un arc ambre sobre les gorges assolellades de cascades.',
      tutorialTip: 'Prem [5 / G] a la vora d’un precipici per creuar grans gorges de cascades en un arc ambre.'
    }),
    cork: Object.freeze({
      name: 'Cork',
      shortName: 'Cork',
      creedTitle: 'Hèlix Solar',
      description: 'Tirabuixó magistral fora d’eix que deixa una doble hèlix de jade i or amb màxima puntuació de flux.',
      tutorialTip: 'Prem [6 / C] per desfermar un tirabuixó aeri amb màxima alçada, suspensió i multiplicador de flux.'
    }),
    thief: Object.freeze({
      name: 'Thief',
      shortName: 'Thief',
      creedTitle: 'Pas Fantasma',
      description: 'Vault veloç entrant amb les cames per davant i trajectòria rasa per fregar sota llindes de pedra a tota velocitat.',
      tutorialTip: 'Prem [7 / T] davant d’una barana o llinda baixa per lliscar-hi per sota sense perdre impuls.'
    })
  }),

  es: Object.freeze({
    frontflip: Object.freeze({
      name: 'Front Flip',
      shortName: 'Front Flip',
      creedTitle: 'Voltereta Solar',
      description: 'Mortal adelante que conserva el impulso, supera los zarzales selváticos y pasa limpio bajo arcos bajos de piedra caliza.',
      tutorialTip: 'Pulsa [1 / Z] corriendo para superar zarzales o deslizarte bajo arcos bajos de piedra.'
    }),
    sideflip: Object.freeze({
      name: 'Side Flip',
      shortName: 'Side Flip',
      creedTitle: 'Tonel del Dosel',
      description: 'Giro lateral compacto en 3D diseñado para esquivar púas de bronce del cañón y aterrizar en cornisas estrechas.',
      tutorialTip: 'Pulsa [2 / X] para trazar un giro lateral preciso entre púas y columnas de piedra.'
    }),
    kong: Object.freeze({
      name: 'Kong',
      shortName: 'Kong',
      creedTitle: 'Impulso Primate',
      description: 'Salto explosivo en plancha impulsándose con ambas manos sobre bloques solares para cruzar amplios abismos del río.',
      tutorialTip: 'Pulsa [3 / K] o [SHIFT / Q] en bloques marcados para catapultarte sobre grandes abismos selváticos.'
    }),
    reverse: Object.freeze({
      name: 'Reverse',
      shortName: 'Reverse',
      creedTitle: 'Vault Torbellino',
      description: 'Vault giratorio de 360 grados de espaldas que eleva con potencia hacia los arcos superiores del viaducto y terrazas.',
      tutorialTip: 'Pulsa [4 / R] junto a un bloque de vault para elevarte hacia balcones altos de piedra.'
    }),
    gainer: Object.freeze({
      name: 'Gainer',
      shortName: 'Gainer',
      creedTitle: 'Arco Lunar',
      description: 'Mortal atrás avanzando con patada lunar que traza un arco ámbar sobre los desfiladeros de cascadas soleadas.',
      tutorialTip: 'Pulsa [5 / G] al borde de un acantilado para cruzar profundos abismos en un arco ámbar.'
    }),
    cork: Object.freeze({
      name: 'Cork',
      shortName: 'Cork',
      creedTitle: 'Hélice Solar',
      description: 'Tirabuzón magistral fuera de eje que deja una doble hélice de jade y oro con máxima puntuación de flujo.',
      tutorialTip: 'Pulsa [6 / C] para desatar un tirabuzón aéreo con máxima altura, suspensión y multiplicador de flujo.'
    }),
    thief: Object.freeze({
      name: 'Thief',
      shortName: 'Thief',
      creedTitle: 'Zancada Fantasma',
      description: 'Vault veloz entrando con las piernas por delante y trayectoria rasante para rozar bajo dinteles de piedra a toda velocidad.',
      tutorialTip: 'Pulsa [7 / T] ante una barandilla o dintel bajo para deslizarte por debajo a toda velocidad.'
    })
  })
});

// Subtle Post-Apocalyptic Jungle Girona World-Building woven poetically into EN / CA / ES!
const LEVEL_TEXT = Object.freeze({
  en: Object.freeze([
    Object.freeze({
      roman: 'I',
      seqBadge: 'CHAPTER I',
      actBadge: 'ACT I · THE SUNLIT CANOPY STEPS',
      eraLocation: 'THE FOUR RIVERS · NINETY STEPS OF LIMESTONE',
      themeLabel: 'Sunlit Steps',
      cardTitle: 'I · Sunlit Steps',
      name: 'Chapter I: Sunlit Canopy Steps',
      hudLabel: 'CH I · SUNLIT CANOPY STEPS',
      subtitle: 'Moss-swallowed limestone stairs — Awaken the Seven Solar Shrines',
      briefLines: Object.freeze([
        'Centuries after the jungle reclaimed the valley of the four rivers, ninety moss-swallowed limestone steps still climb toward the morning sun.',
        'You are Kael’an, a young Sun-Runner baboon. Seven carved Solar Shrines await along the sunlit terraces to awaken each parkour technique before the Great Monsoon Eclipse.',
        'Pass the weathered stone lioness by the ancient gate, awaken the seven arts step by step, and sound the Summit Call from the Dawn Sky Perch.'
      ]),
      epilogueQuote: '“Touch the stone lioness at the gate, and the ninety sunlit steps will always carry you home.”',
      epilogueTitle: 'THE SEVEN SOLAR SHRINES AWAKENED',
      epilogueBody: 'Rising from emerald moss and hibiscus petals, Kael’an carries all seven Sun-Runner techniques in unbroken rhythm. Downriver, monsoon clouds gather over the jade gorge—the ancient viaducts call.',
      loreWhispers: Object.freeze([
        '“By the lower gate stands a weathered stone lioness; old canopy runners still brush her flank for a safe return.”',
        '“Ninety pale limestone steps once echoed with bells; today they echo with the bounds of the Sun-Runners.”',
        '“Four rivers met below these roots before the rainforest rose—follow the sunlit stone and never lose the wind.”',
        '“Each golden Sun Talisman holds warmth from before the Great Eclipse, waiting where only nimble hands climb.”'
      ])
    }),
    Object.freeze({
      roman: 'II',
      seqBadge: 'CHAPTER II',
      actBadge: 'ACT II · JADE CASCADE VIADUCTS',
      eraLocation: 'RED-IRON GORGE · OVERGROWN RIVER HOUSES',
      themeLabel: 'Jade Cascades',
      cardTitle: 'II · Jade Cascades',
      name: 'Chapter II: Jade Cascade Viaducts',
      hudLabel: 'CH II · JADE CASCADE VIADUCTS',
      subtitle: 'Hanging ochre facades & red-iron trusses — Crumbling spans & twin waterfalls',
      briefLines: Object.freeze([
        'Along the misty jade gorge, tall faded ochre, saffron, and terracotta river-houses lean over roaring cascades, half-swallowed by hanging lianas.',
        'With all seven techniques awakened, Kael’an races across crumbling limestone aqueducts and a rusted crimson iron lattice bridge still spanning the spray.',
        'Skim beneath low stone lintels, outrun trembling slabs, and carry the solar spark across the twin waterfalls toward the upper wall.'
      ]),
      epilogueQuote: '“Where saffron walls lean over jade water and crimson iron hums in the mist, the Sun-Runner flies untouched.”',
      epilogueTitle: 'ACROSS THE RED-IRON GORGE',
      epilogueBody: 'Kael’an’s Summit Call rings across the hanging facades and twin waterfalls, scattering scarlet macaws into the canyon mist. Ahead rises the last ascent before eclipse-fall: the Amber Crown Spire.',
      loreWhispers: Object.freeze([
        '“Faded ochre and terracotta windows still gaze down at the jade gorge, now framing nests of emerald parrots.”',
        '“Men once riveted that crimson iron lattice against the flood; now lianas braid its beams above the cascades.”',
        '“When ancient river mortar trembles underfoot, trust your momentum—hesitation is the only true chasm.”',
        '“Twin waterfalls guard the hidden stair climbing from the drowned riverbanks toward the old stone watchwall.”'
      ])
    }),
    Object.freeze({
      roman: 'III',
      seqBadge: 'CHAPTER III',
      actBadge: 'ACT III · AMBER CROWN SPIRE',
      eraLocation: 'OLD WATCHWALL · THE RECLAIMED BELL TOWER',
      themeLabel: 'Amber Spire',
      cardTitle: 'III · Amber Crown Spire',
      name: 'Chapter III: Amber Crown Spire',
      hudLabel: 'CH III · AMBER CROWN SPIRE',
      subtitle: 'Torchlit battlements & root-woven arches — Rekindle the Crown Beacon',
      briefLines: Object.freeze([
        'Amber twilight settles over the narrow root-woven stone arches of the old quarter as golden swarms drift above the broken battlements.',
        'Before the Great Monsoon Eclipse seals the valley of the four rivers, Kael’an must conquer the crumbling sky-bridges and climb the great stone bell-tower.',
        'Chain all seven techniques into pure solar flow, rekindle the Crown Beacon atop the Sky Perch, and take the final Canopy Plunge.'
      ]),
      epilogueQuote: '“Above the four rivers and the reclaimed bell-tower, the Crown Beacon burns—and the canopy runs free.”',
      epilogueTitle: 'KEEPER OF THE CROWN BEACON',
      epilogueBody: 'Standing tall amidst glowing petals beneath the rekindled bell-tower flame, Kael’an watches the monsoon clouds part in liquid gold over the sunlit valley of the four rivers. Across every vine-draped step, red-iron span, and ancient battlement, the legend of Babuino—Sun-Runner of the Canopy—endures.',
      loreWhispers: Object.freeze([
        '“Through the narrow root-woven arches of the old quarter, the evening wind still whispers in stone.”',
        '“Golden swarms drift above the broken watchwall whenever a true runner climbs toward the bell-tower.”',
        '“Ten generations of canopy wildlife have watched this great bell-tower rise above the rainforest mist.”',
        '“When the Crown Beacon blazes at twilight, step off the Sky Perch and let the blossoms catch your fall.”'
      ])
    })
  ]),

  ca: Object.freeze([
    Object.freeze({
      roman: 'I',
      seqBadge: 'CAPÍTOL I',
      actBadge: 'ACTE I · GRAONS DEL DOSSEL SOLAR',
      eraLocation: 'ELS QUATRE RIUS · NORANTA GRAONS DE PEDRA',
      themeLabel: 'Graons del Sol',
      cardTitle: 'I · Graons del Sol',
      name: 'Capítol I: Graons del Dossel Solar',
      hudLabel: 'CAP I · GRAONS DEL DOSSEL SOLAR',
      subtitle: 'Escales de calcària cobertes de molsa — Desperta els Set Santuaris Solars',
      briefLines: Object.freeze([
        'Segles després que la selva reconquerís la vall dels quatre rius, noranta graons de pedra calcària encara s’enfilen cap al sol del matí.',
        'Ets en Kael’an, un jove babuí Corredor Solar. Set Santuaris Solars esculpits t’esperen a les terrasses per despertar cada tècnica abans del Gran Eclipsi del Monsó.',
        'Passa vora la vella lleona de pedra del portal antic, desperta les set arts pas a pas i fes ressonar la Crida del Cim des del Mirador de l’Alba.'
      ]),
      epilogueQuote: '«Toca la lleona de pedra vora el portal, i els noranta graons assolellats sempre et tornaran a casa.»',
      epilogueTitle: 'ELS SET SANTUARIS SOLARS DESPERTATS',
      epilogueBody: 'Alçant-se entre molsa maragda i pètals d’hibisc, en Kael’an domina ja les set tècniques del Corredor Solar en un ritme perfecte. Riu avall, els núvols del monsó s’apleguen sobre la gorja jade.',
      loreWhispers: Object.freeze([
        '«Vora el portal baix s’alça una lleona de pedra desgastada; els vells corredors encara li toquen el flanc per tornar sans i estalvis.»',
        '«Noranta graons de pedra pàl·lida ressonaven abans amb campanes; avui ressonen amb les passes dels Corredors Solars.»',
        '«Quatre rius s’unien sota aquestes arrels abans que pugés la selva: segueix la pedra daurada i no perdis mai el vent.»',
        '«Cada Talismà Solar conserva l’escalfor d’abans del Gran Eclipsi, allà on només arriben mans àgils.»'
      ])
    }),
    Object.freeze({
      roman: 'II',
      seqBadge: 'CAPÍTOL II',
      actBadge: 'ACTE II · VIADUCTES DE CASCADA JADE',
      eraLocation: 'GORJA DE FERRO ROIG · CASES PENJADES DEL RIU',
      themeLabel: 'Cascades Jade',
      cardTitle: 'II · Cascades Jade',
      name: 'Capítol II: Viaductes de Cascada Jade',
      hudLabel: 'CAP II · VIADUCTES DE CASCADA JADE',
      subtitle: 'Façanes ocres i gelosia de ferro roig — Trams esfondrats i cascades bessones',
      briefLines: Object.freeze([
        'Sobre la gorja de boira jade, altes cases ocres, safrà i terracota s’inclinen sobre cascades rugents, mig engolides per lianes penjants.',
        'Amb les set tècniques despertes, en Kael’an corre per viaductes de pedra esfondrats i una gelosia rovellada de ferro carmesí que encara creua l’escuma.',
        'Llisca sota llindes baixes de pedra, fuig de lloses que tremolen i porta l’espurna solar més enllà de les cascades bessones.'
      ]),
      epilogueQuote: '«Allà on els murs safrà miren l’aigua jade i el ferro carmesí vibra dins la boira, el Corredor Solar vola lliure.»',
      epilogueTitle: 'MÉS ENLLÀ DE LA GORJA DE FERRO ROIG',
      epilogueBody: 'La Crida del Cim d’en Kael’an ressona per les façanes penjades i les cascades bessones, enlairant guacamais escarlata dins la boira. Al davant s’alça l’últim cim abans de l’eclipsi: l’Agulla de la Corona d’Ambre.',
      loreWhispers: Object.freeze([
        '«Finestres ocres i terracota encara guaiten la gorja jade, ara emmarcant nius de lloros maragda.»',
        '«Antigament reblaren aquella gelosia de ferro roig contra les riuades; avui les lianes n’abracen les bigues sobre les cascades.»',
        '«Quan el morter antic del riu tremola sota els peus, confia en l’impuls: dubtar és l’únic abisme real.»',
        '«Les cascades bessones custodien l’escala oculta que puja de les ribes negades cap a la vella muralla.»'
      ])
    }),
    Object.freeze({
      roman: 'III',
      seqBadge: 'CAPÍTOL III',
      actBadge: 'ACTE III · AGULLA DE LA CORONA D’AMBRE',
      eraLocation: 'VELLA MURALLA · EL CAMPANAR RECONQUERIT',
      themeLabel: 'Agulla d’Ambre',
      cardTitle: 'III · Agulla d’Ambre',
      name: 'Capítol III: Agulla de la Corona d’Ambre',
      hudLabel: 'CAP III · AGULLA DE LA CORONA D’AMBRE',
      subtitle: 'Merlets amb torxes i arcs d’arrels — Reencén el Far de la Corona',
      briefLines: Object.freeze([
        'El crepuscle ambre davalla sobre els estrets arcs de pedra trenats d’arrels del barri antic mentre eixams daurats suren damunt els merlets trencats.',
        'Abans que el Gran Eclipsi del Monsó segelli la vall dels quatre rius, en Kael’an ha de vèncer els ponts esfondrats i escalar el gran campanar de pedra.',
        'Enllaça les set tècniques en flux solar pur, reencén el Far de la Corona al Mirador del Cel i fes el Salt del Dossel final.'
      ]),
      epilogueQuote: '«Sobre els quatre rius i el campanar reconquerit, el Far de la Corona crema—i el dossel corre lliure.»',
      epilogueTitle: 'GUARDIÀ DEL FAR DE LA CORONA',
      epilogueBody: 'Dret entre pètals brillants sota la flama reencesa del gran campanar, en Kael’an veu obrir-se els núvols del monsó en or líquid sobre la vall dels quatre rius. Per cada graó cobert de molsa, tram de ferro roig i vella muralla, perdura la llegenda de Babuí, Corredor Solar del Dossel.',
      loreWhispers: Object.freeze([
        '«Pels estrets arcs de pedra teixits d’arrels del barri vell, el vent del vespre encara xiuxiueja entre les pedres.»',
        '«Eixams daurats suren sobre els merlets de la muralla cada cop que un veritable corredor puja cap al campanar.»',
        '«Deu generacions del bosc han contemplat aquest gran campanar alçant-se per sobre la boira de la selva.»',
        '«Quan el Far de la Corona flamegi al crepuscle, salta des del Mirador del Cel i deixa que les flors t’acullin.»'
      ])
    })
  ]),

  es: Object.freeze([
    Object.freeze({
      roman: 'I',
      seqBadge: 'CAPÍTULO I',
      actBadge: 'ACTO I · PELDAÑOS DEL DOSEL SOLAR',
      eraLocation: 'LOS CUATRO RÍOS · NOVENTA PELDAÑOS DE CALIZA',
      themeLabel: 'Peldaños del Sol',
      cardTitle: 'I · Peldaños del Sol',
      name: 'Capítulo I: Peldaños del Dosel Solar',
      hudLabel: 'CAP I · PELDAÑOS DEL DOSEL SOLAR',
      subtitle: 'Escalinata de caliza cubierta de musgo — Despierta los Siete Santuarios Solares',
      briefLines: Object.freeze([
        'Siglos después de que la selva reclamara el valle de los cuatro ríos, noventa peldaños de piedra caliza aún ascienden hacia el sol de la mañana.',
        'Eres Kael’an, un joven babuino Corredor Solar. Siete Santuarios Solares tallados aguardan en las terrazas para despertar cada técnica antes del Gran Eclipse del Monzón.',
        'Pasa junto a la gastada leona de piedra del antiguo portal, despierta las siete artes paso a paso y lanza la Llamada de la Cumbre desde el Mirador del Alba.'
      ]),
      epilogueQuote: '«Toca la leona de piedra junto al portal, y los noventa peldaños soleados siempre te traerán de vuelta a casa.»',
      epilogueTitle: 'LOS SIETE SANTUARIOS SOLARES DESPERTADOS',
      epilogueBody: 'Erguido entre musgo esmeralda y pétalos de hibisco, Kael’an domina ya las siete técnicas del Corredor Solar en ritmo perfecto. Río abajo, las nubes del monzón se ciernen sobre la garganta jade.',
      loreWhispers: Object.freeze([
        '«Junto al portal bajo aguarda una gastada leona de piedra; los viejos corredores aún rozan su flanco para regresar a salvo.»',
        '«Noventa peldaños de caliza pálida resonaron antaño con campanas; hoy resuenan con las zancadas de los Corredores Solares.»',
        '«Cuatro ríos confluían bajo estas raíces antes de que alzara la selva: sigue la piedra dorada y no pierdas el viento.»',
        '«Cada Talismán Solar guarda el calor anterior al Gran Eclipse, oculto donde solo alcanzan manos ágiles.»'
      ])
    }),
    Object.freeze({
      roman: 'II',
      seqBadge: 'CAPÍTULO II',
      actBadge: 'ACTO II · VIADUCTOS DE CASCADA JADE',
      eraLocation: 'GARGANTA DE HIERRO ROJO · CASAS COLGADAS DEL RÍO',
      themeLabel: 'Cascadas Jade',
      cardTitle: 'II · Cascadas Jade',
      name: 'Capítulo II: Viaductos de Cascada Jade',
      hudLabel: 'CAP II · VIADUCTOS DE CASCADA JADE',
      subtitle: 'Fachadas ocres y celosía de hierro rojo — Tramos quebradizos y cascadas gemelas',
      briefLines: Object.freeze([
        'Sobre la bruma de la garganta jade, altas casas de ocre, azafrán y terracota se asoman sobre cascadas rugientes, medio envueltas en lianas.',
        'Con las siete técnicas despiertas, Kael’an corre por viaductos de caliza quebradizos y una celosía oxidada de hierro carmesí que aún cruza la espuma.',
        'Deslízate bajo dinteles bajos de piedra, escapa de losas temblorosas y lleva la chispa solar más allá de las cascadas gemelas.'
      ]),
      epilogueQuote: '«Donde muros de azafrán miran al agua jade y el hierro carmesí vibra en la bruma, el Corredor Solar vuela libre.»',
      epilogueTitle: 'A TRAVÉS DE LA GARGANTA DE HIERRO ROJO',
      epilogueBody: 'La Llamada de la Cumbre de Kael’an resuena entre las fachadas colgadas y las cascadas gemelas, alzando guacamayos escarlata sobre la bruma. Delante aguarda la última cima antes del eclipse: la Aguja de la Corona Ámbar.',
      loreWhispers: Object.freeze([
        '«Ventanas de ocre y terracota aún contemplan la garganta jade, enmarcando hoy nidos de loros esmeralda.»',
        '«Antaño remacharon aquella celosía de hierro rojo contra las crecidas; hoy las lianas trenzan sus vigas sobre las cascadas.»',
        '«Cuando el viejo mortero del río tiembla bajo tus pies, confía en el impulso: dudar es el único abismo real.»',
        '«Las cascadas gemelas guardan la escalera oculta que sube desde las riberas inundadas hacia la vieja muralla.»'
      ])
    }),
    Object.freeze({
      roman: 'III',
      seqBadge: 'CAPÍTULO III',
      actBadge: 'ACTO III · AGUJA DE LA CORONA ÁMBAR',
      eraLocation: 'VIEJA MURALLA · EL CAMPANARIO RECONQUISTADO',
      themeLabel: 'Aguja Ámbar',
      cardTitle: 'III · Aguja Ámbar',
      name: 'Capítulo III: Aguja de la Corona Ámbar',
      hudLabel: 'CAP III · AGUJA DE LA CORONA ÁMBAR',
      subtitle: 'Almenas con antorchas y arcos de raíces — Reaviva el Faro de la Corona',
      briefLines: Object.freeze([
        'El crepúsculo ámbar desciende sobre los estrechos arcos de piedra trenzados de raíces del barrio antiguo mientras enjambres dorados flotan sobre las almenas rotas.',
        'Antes de que el Gran Eclipse del Monzón selle el valle de los cuatro ríos, Kael’an debe superar los puentes quebradizos y escalar el gran campanario de piedra.',
        'Encadena las siete técnicas en flujo solar puro, reaviva el Faro de la Corona en el Mirador del Cielo y ejecuta el Salto del Dosel final.'
      ]),
      epilogueQuote: '«Sobre los cuatro ríos y el campanario reconquistado, el Faro de la Corona arde—y el dosel corre libre.»',
      epilogueTitle: 'GUARDIÁN DEL FARO DE LA CORONA',
      epilogueBody: 'Erguido entre pétalos luminosos bajo la llama reavivada del gran campanario, Kael’an observa abrirse las nubes del monzón en oro líquido sobre el valle de los cuatro ríos. En cada peldaño cubierto de musgo, tramo de hierro rojo y vieja muralla, perdura la leyenda de Babuino, Corredor Solar del Dosel.',
      loreWhispers: Object.freeze([
        '«Por los estrechos arcos de piedra tejidos de raíces del barrio antiguo, el viento del ocaso aún susurra en la piedra.»',
        '«Enjambres dorados flotan sobre las almenas de la vieja muralla cada vez que un verdadero corredor asciende hacia el campanario.»',
        '«Diez generaciones del bosque han visto alzarse este gran campanario por encima de la bruma selvática.»',
        '«Cuando el Faro de la Corona llamee al anochecer, lánzate desde el Mirador del Cielo y deja que las flores acojan tu vuelo.»'
      ])
    })
  ])
});

function normalizeLang(raw) {
  if (typeof raw !== 'string') return null;
  const code = raw.trim().toLowerCase().slice(0, 2);
  if (code === 'ca' || code === 'es' || code === 'en') return code;
  return null;
}

function detectInitialLang() {
  try {
    if (typeof localStorage !== 'undefined' && localStorage) {
      const saved = normalizeLang(localStorage.getItem(STORAGE_KEY));
      if (saved) return saved;
    }
  } catch (_e) {}

  try {
    if (typeof navigator !== 'undefined' && navigator) {
      const navLang = normalizeLang(navigator.language || (Array.isArray(navigator.languages) && navigator.languages[0]) || '');
      if (navLang) return navLang;
    }
  } catch (_e) {}

  return 'en';
}

let currentLang = detectInitialLang();
const listeners = new Set();

function syncDocumentLang(lang) {
  try {
    if (typeof document !== 'undefined' && document && document.documentElement) {
      document.documentElement.lang = lang;
    }
  } catch (_e) {}
}

syncDocumentLang(currentLang);

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  const next = normalizeLang(lang) || 'en';
  const changed = next !== currentLang;
  currentLang = next;

  try {
    if (typeof localStorage !== 'undefined' && localStorage) {
      localStorage.setItem(STORAGE_KEY, next);
    }
  } catch (_e) {}

  syncDocumentLang(next);

  if (changed) {
    for (const fn of Array.from(listeners)) {
      try {
        fn(next);
      } catch (_err) {}
    }
  }
  return currentLang;
}

export function onLangChange(fn) {
  if (typeof fn !== 'function') return () => {};
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function t(key, vars) {
  const dict = STRINGS[currentLang] || STRINGS.en;
  let template = dict[key];
  if (template === undefined) {
    template = STRINGS.en[key];
  }
  if (template === undefined) {
    return String(key || '');
  }
  if (!vars || typeof vars !== 'object') {
    return template;
  }
  return template.replace(/\{(\w+)\}/g, (_match, name) => {
    return vars[name] !== undefined && vars[name] !== null ? String(vars[name]) : '';
  });
}

export function getMoveText(moveId) {
  const table = MOVE_TEXT[currentLang] || MOVE_TEXT.en;
  if (table && table[moveId]) return table[moveId];
  if (MOVE_TEXT.en[moveId]) return MOVE_TEXT.en[moveId];
  return {
    name: String(moveId || ''),
    shortName: String(moveId || ''),
    creedTitle: '',
    description: '',
    tutorialTip: ''
  };
}

export function getLevelText(levelIndex) {
  const idx = Math.max(0, Number(levelIndex) | 0);
  const list = LEVEL_TEXT[currentLang] || LEVEL_TEXT.en;
  if (list && list[idx]) return list[idx];
  if (LEVEL_TEXT.en[idx]) return LEVEL_TEXT.en[idx];
  const roman = ROMANS[idx] || String(idx + 1);
  return {
    roman,
    seqBadge: `CHAPTER ${roman}`,
    actBadge: `ACT ${roman}`,
    eraLocation: '',
    themeLabel: '',
    cardTitle: `${roman}`,
    name: `Chapter ${roman}`,
    hudLabel: `CH ${roman}`,
    subtitle: '',
    briefLines: [],
    epilogueQuote: '',
    epilogueTitle: '',
    epilogueBody: '',
    loreWhispers: []
  };
}

export function getLoreWhisper(levelIndex, indexOrKey) {
  const lv = getLevelText(levelIndex);
  const pool = Array.isArray(lv.loreWhispers) && lv.loreWhispers.length ? lv.loreWhispers : [];
  if (!pool.length) return '';
  if (typeof indexOrKey === 'number' && Number.isFinite(indexOrKey)) {
    return pool[Math.abs(indexOrKey | 0) % pool.length];
  }
  if (typeof indexOrKey === 'string' && indexOrKey) {
    const m = indexOrKey.match(/(\d+)\s*$/);
    if (m) {
      const n = parseInt(m[1], 10);
      return pool[Math.abs((n > 0 ? n - 1 : n)) % pool.length];
    }
    let h = 0;
    for (let i = 0; i < indexOrKey.length; i++) {
      h = (h * 31 + indexOrKey.charCodeAt(i)) | 0;
    }
    return pool[Math.abs(h) % pool.length];
  }
  return pool[0];
}

export const I18N = Object.freeze({
  STORAGE_KEY,
  SUPPORTED,
  LANG_META,
  STRINGS,
  MOVE_TEXT,
  LEVEL_TEXT,
  getLang,
  setLang,
  onLangChange,
  t,
  getMoveText,
  getLevelText,
  getLoreWhisper
});

export default I18N;
