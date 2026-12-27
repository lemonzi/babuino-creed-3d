// Lightweight Zero-Dependency Internationalization (EN / CA / ES)
// for "Creed of the Canopy 3D: Babuino" — ES Module, zero external deps, zero emojis.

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
    docTitle: 'Creed of the Canopy 3D: Babuino',

    'lang.selectorAria': 'Select Language',

    'title.screenAria': 'Title Screen',
    'title.main': 'CREED OF THE CANOPY 3D',
    'title.subtitle': 'BABUINO · 3D ANIMUS SEQUENCE',
    'title.selectSequenceAria': 'Select Sequence',
    'title.repertoireKicker': '8-MOVE ASSASSIN PARKOUR REPERTOIRE',
    'title.enterAnimus': 'ENTER THE 3D ANIMUS',
    'title.installApp': 'INSTALL APP',
    'title.portraitTip': 'Tip: Rotate to landscape for panoramic handheld view',

    'controls.move3d': 'Move 3D',
    'controls.jumpMantle': 'Jump/Mantle',
    'controls.eightMoves': '8 Parkour Moves',
    'controls.smartVault': 'Smart Vault',
    'controls.cameraToggle': '3D Chase/Side Cam',
    'controls.eagleVision': 'Eagle Vision',
    'controls.synchronize': 'Synchronize',
    'controls.mute': 'Mute',
    'controls.restart': 'Restart',

    'hud.sync': 'SYNC',
    'hud.syncAria': 'Animus Sync {health} of {maxHealth}',
    'hud.feathersTitle': 'Golden Eagle Feathers',
    'hud.movesCount': '{done}/{total} MOVES',
    'hud.flowScore': 'FLOW SCORE',
    'hud.camTagChase': '3D',
    'hud.camTagSide': 'SID',
    'hud.camChaseTitle': 'Camera Mode: 3D Chase (TAB)',
    'hud.camSideTitle': 'Camera Mode: 3D Side (TAB)',
    'hud.eagleBtnTitle': 'Eagle Vision (E)',
    'hud.muteBtnTitle': 'Toggle Audio Mute (M)',
    'hud.pauseBtnTitle': 'Animus Codex & Pause (P)',
    'hud.parkourMovesAria': 'Parkour Moves',
    'hud.moveAria': '{name} (Key {key})',

    'prompt.vpLeap': 'Synchronized · Dive Forward for Leap of Faith',
    'prompt.vpSync': 'Press [F] to Synchronize · Leap of Faith',
    'prompt.vaultReady': 'Vault Ready: [4] Kong · [8] Thief · [5] Reverse',

    'touch.controlsAria': '3D Multi-Touch Controls',
    'touch.joystickAria': 'Virtual 360 Analog Joystick',
    'touch.actionsAria': 'Right-Thumb Actions',
    'touch.sync': 'SYNC',
    'touch.syncAria': 'Synchronize Viewpoint',
    'touch.vault': 'VAULT',
    'touch.vaultAria': 'Smart Vault',
    'touch.jump': 'JUMP',
    'touch.jumpAria': 'Jump and Mantle',

    'pause.heading': 'ANIMUS 3D CODEX',
    'pause.memoryPaused': 'MEMORY PAUSED · {seq}',
    'pause.switchSequence': 'Switch Sequence:',
    'pause.resume': 'RESUME MEMORY',
    'pause.restart': 'RESTART SEQUENCE',
    'pause.titleScreen': 'TITLE SCREEN',

    'complete.heading': 'SEQUENCE SYNCHRONIZED',
    'complete.syncGrade': 'SYNC GRADE',
    'complete.maxCombo': 'MAX COMBO',
    'complete.feathers': 'FEATHERS',
    'complete.parkourMastery': 'PARKOUR MASTERY',
    'complete.masteryGridKicker': '8-MOVE PARKOUR MASTERY GRID',
    'complete.mastered': 'MASTERED',
    'complete.unperformed': 'UNPERFORMED',
    'complete.nextSequence': 'NEXT SEQUENCE',
    'complete.replaySequence': 'REPLAY SEQUENCE',
    'complete.memoryComplete': 'Memory Complete',

    'rotate.aria': 'Rotate Device to Landscape',
    'rotate.title': 'ROTATE TO LANDSCAPE',
    'rotate.subtitle': 'Panoramic handheld view gives full 3D visibility with dual-thumb parkour controls.',
    'rotate.dismiss': 'Play in Portrait Anyway',

    'webgl.unavailable': 'WebGL graphics are unavailable or disabled in this browser session. You can launch the ultra-fast 2D Canvas edition immediately with full 8-move parkour and zero WebGL requirements.',
    'webgl.play2d': 'PLAY 2D CANOPY EDITION',

    'callout.perfectVault': 'PERFECT VAULT',
    'callout.featherTitle': 'ANIMUS FEATHER COLLECTED',
    'callout.featherSubCount': 'Relic {collected} / {total} · +250 SYNC',
    'callout.featherSub': 'Golden Eagle Feather · +250 SYNC',
    'callout.checkpointTitle': 'MEMORY CHECKPOINT',
    'callout.checkpointSub': 'Animus synchronization anchored',
    'callout.eagleOnTitle': 'EAGLE VISION ACTIVE',
    'callout.eagleOffTitle': 'EAGLE VISION DISENGAGED',
    'callout.eagleOnSub': 'Vaults in gold · Ledges in cyan · Threats in crimson',
    'callout.eagleOffSub': 'Returning to canopy spectrum',
    'callout.syncTitle': 'VIEWPOINT SYNCHRONIZED',
    'callout.syncSub': 'Leap off the Eagle Perch into the hay bed below!',
    'callout.leapTitle': 'LEAP OF FAITH',
    'callout.leapSub': 'Nothing is true · Everything is permitted',
    'callout.desyncTitle': 'DESYNCHRONIZED',
    'callout.desyncSub': 'Restoring last memory anchor...',
    'callout.camChaseTitle': '3D CHASE CAMERA',
    'callout.camSideTitle': '3D SIDE CAMERA',
    'callout.camChaseSub': 'Over-the-shoulder Assassin view · Drag mouse to orbit',
    'callout.camSideSub': 'Profile canopy framing · Press TAB to toggle',
    'callout.startFallbackSub': 'Master all 8 parkour moves & reach the Eagle Viewpoint'
  }),

  ca: Object.freeze({
    docTitle: 'El Credo del Dossel 3D: Babuino',

    'lang.selectorAria': 'Seleccionar idioma',

    'title.screenAria': 'Pantalla de títol',
    'title.main': 'EL CREDO DEL DOSSEL 3D',
    'title.subtitle': 'BABUINO · SEQÜÈNCIA ANIMUS 3D',
    'title.selectSequenceAria': 'Seleccionar seqüència',
    'title.repertoireKicker': 'REPERTORI DE 8 MOVIMENTS DE PARKOUR ASSASSÍ',
    'title.enterAnimus': "ENTRAR A L'ANIMUS 3D",
    'title.installApp': 'INSTAL·LAR APP',
    'title.portraitTip': 'Consell: Gira el dispositiu en horitzontal per a la vista panoràmica',

    'controls.move3d': 'Moure en 3D',
    'controls.jumpMantle': 'Saltar/Grimpar',
    'controls.eightMoves': '8 Moviments',
    'controls.smartVault': 'Vault intel·ligent',
    'controls.cameraToggle': 'Càmera 3D/Lateral',
    'controls.eagleVision': "Visió d'Àguila",
    'controls.synchronize': 'Sincronitzar',
    'controls.mute': 'Silenciar',
    'controls.restart': 'Reiniciar',

    'hud.sync': 'SINC',
    'hud.syncAria': 'Sincronització Animus {health} de {maxHealth}',
    'hud.feathersTitle': "Plomes d'Àguila Daurada",
    'hud.movesCount': '{done}/{total} MOVS',
    'hud.flowScore': 'PUNTUACIÓ',
    'hud.camTagChase': '3D',
    'hud.camTagSide': 'LAT',
    'hud.camChaseTitle': 'Mode de càmera: 3D Persecució (TAB)',
    'hud.camSideTitle': 'Mode de càmera: 3D Lateral (TAB)',
    'hud.eagleBtnTitle': "Visió d'Àguila (E)",
    'hud.muteBtnTitle': 'Silenciar àudio (M)',
    'hud.pauseBtnTitle': 'Còdex Animus i Pausa (P)',
    'hud.parkourMovesAria': 'Moviments de Parkour',
    'hud.moveAria': '{name} (Tecla {key})',

    'prompt.vpLeap': 'Sincronitzat · Llança’t endavant per al Salt de Fe',
    'prompt.vpSync': 'Prem [F] per Sincronitzar · Salt de Fe',
    'prompt.vaultReady': 'Vault a punt: [4] Kong · [8] Thief · [5] Reverse',

    'touch.controlsAria': 'Controls multitàctils 3D',
    'touch.joystickAria': 'Joystick analògic virtual 360',
    'touch.actionsAria': 'Accions del polze dret',
    'touch.sync': 'SINC',
    'touch.syncAria': 'Sincronitzar talaia',
    'touch.vault': 'BOT',
    'touch.vaultAria': 'Vault intel·ligent',
    'touch.jump': 'SALT',
    'touch.jumpAria': 'Saltar i grimpar',

    'pause.heading': 'CÒDEX ANIMUS 3D',
    'pause.memoryPaused': 'MEMÒRIA EN PAUSA · {seq}',
    'pause.switchSequence': 'Canviar seqüència:',
    'pause.resume': 'REPRENDRE MEMÒRIA',
    'pause.restart': 'REINICIAR SEQÜÈNCIA',
    'pause.titleScreen': 'PANTALLA DE TÍTOL',

    'complete.heading': 'SEQÜÈNCIA SINCRONITZADA',
    'complete.syncGrade': 'RANG SINC',
    'complete.maxCombo': 'COMBO MÀX',
    'complete.feathers': 'PLOMES',
    'complete.parkourMastery': 'DOMINI PARKOUR',
    'complete.masteryGridKicker': 'DOMINI DELS 8 MOVIMENTS DE PARKOUR',
    'complete.mastered': 'DOMINAT',
    'complete.unperformed': 'PENDENT',
    'complete.nextSequence': 'SEQÜÈNCIA SEGÜENT',
    'complete.replaySequence': 'REPETIR SEQÜÈNCIA',
    'complete.memoryComplete': 'Memòria completada',

    'rotate.aria': 'Gira el dispositiu en horitzontal',
    'rotate.title': 'GIRA EN HORITZONTAL',
    'rotate.subtitle': 'La vista panoràmica ofereix visibilitat 3D completa amb controls tàctils a dos polzes.',
    'rotate.dismiss': 'Jugar en vertical igualment',

    'webgl.unavailable': 'Els gràfics WebGL no estan disponibles o estan desactivats en aquest navegador. Pots obrir ara mateix l’edició 2D Canvas ultraràpida amb els 8 moviments de parkour i sense requisits WebGL.',
    'webgl.play2d': 'JUGAR EDICIÓ 2D DEL DOSSEL',

    'callout.perfectVault': 'VAULT PERFECTE',
    'callout.featherTitle': "PLOMA DE L'ANIMUS RECOLLIDA",
    'callout.featherSubCount': 'Relíquia {collected} / {total} · +250 SINC',
    'callout.featherSub': "Ploma d'Àguila Daurada · +250 SINC",
    'callout.checkpointTitle': 'PUNT DE CONTROL DE MEMÒRIA',
    'callout.checkpointSub': "Sincronització de l'Animus ancorada",
    'callout.eagleOnTitle': "VISIÓ D'ÀGUILA ACTIVA",
    'callout.eagleOffTitle': "VISIÓ D'ÀGUILA DESACTIVADA",
    'callout.eagleOnSub': 'Vaults en or · Cornises en cian · Amenaces en carmesí',
    'callout.eagleOffSub': "Tornant a l'espectre del dossel",
    'callout.syncTitle': 'TALAIA SINCRONITZADA',
    'callout.syncSub': "Salta des del mirador de l'àguila cap al paller!",
    'callout.leapTitle': 'SALT DE FE',
    'callout.leapSub': 'Res és veritat · Tot està permès',
    'callout.desyncTitle': 'DESSINCRONITZAT',
    'callout.desyncSub': "Restaurant l'últim ancoratge de memòria...",
    'callout.camChaseTitle': 'CÀMERA 3D PERSECUCIÓ',
    'callout.camSideTitle': 'CÀMERA 3D LATERAL',
    'callout.camChaseSub': "Vista d'assassí sobre l'espatlla · Arrossega el ratolí per orbitar",
    'callout.camSideSub': 'Enquadrament lateral del dossel · Prem TAB per canviar',
    'callout.startFallbackSub': "Domina els 8 moviments de parkour i arriba a la Talaia de l'Àguila"
  }),

  es: Object.freeze({
    docTitle: 'El Credo del Dosel 3D: Babuino',

    'lang.selectorAria': 'Seleccionar idioma',

    'title.screenAria': 'Pantalla de título',
    'title.main': 'EL CREDO DEL DOSEL 3D',
    'title.subtitle': 'BABUINO · SECUENCIA ANIMUS 3D',
    'title.selectSequenceAria': 'Seleccionar secuencia',
    'title.repertoireKicker': 'REPERTORIO DE 8 MOVIMIENTOS DE PARKOUR ASESINO',
    'title.enterAnimus': 'ENTRAR EN EL ANIMUS 3D',
    'title.installApp': 'INSTALAR APP',
    'title.portraitTip': 'Consejo: Gira el dispositivo en horizontal para vista panorámica',

    'controls.move3d': 'Mover en 3D',
    'controls.jumpMantle': 'Saltar/Trepar',
    'controls.eightMoves': '8 Movimientos',
    'controls.smartVault': 'Vault inteligente',
    'controls.cameraToggle': 'Cámara 3D/Lateral',
    'controls.eagleVision': 'Vista de Águila',
    'controls.synchronize': 'Sincronizar',
    'controls.mute': 'Silenciar',
    'controls.restart': 'Reiniciar',

    'hud.sync': 'SINC',
    'hud.syncAria': 'Sincronización Animus {health} de {maxHealth}',
    'hud.feathersTitle': 'Plumas de Águila Dorada',
    'hud.movesCount': '{done}/{total} MOVS',
    'hud.flowScore': 'PUNTUACIÓN',
    'hud.camTagChase': '3D',
    'hud.camTagSide': 'LAT',
    'hud.camChaseTitle': 'Modo de cámara: 3D Persecución (TAB)',
    'hud.camSideTitle': 'Modo de cámara: 3D Lateral (TAB)',
    'hud.eagleBtnTitle': 'Vista de Águila (E)',
    'hud.muteBtnTitle': 'Silenciar audio (M)',
    'hud.pauseBtnTitle': 'Códice Animus y Pausa (P)',
    'hud.parkourMovesAria': 'Movimientos de Parkour',
    'hud.moveAria': '{name} (Tecla {key})',

    'prompt.vpLeap': 'Sincronizado · Lánzate hacia delante para el Salto de Fe',
    'prompt.vpSync': 'Pulsa [F] para Sincronizar · Salto de Fe',
    'prompt.vaultReady': 'Vault listo: [4] Kong · [8] Thief · [5] Reverse',

    'touch.controlsAria': 'Controles multitáctiles 3D',
    'touch.joystickAria': 'Joystick analógico virtual 360',
    'touch.actionsAria': 'Acciones del pulgar derecho',
    'touch.sync': 'SINC',
    'touch.syncAria': 'Sincronizar atalaya',
    'touch.vault': 'PASO',
    'touch.vaultAria': 'Vault inteligente',
    'touch.jump': 'SALTO',
    'touch.jumpAria': 'Saltar y trepar',

    'pause.heading': 'CÓDICE ANIMUS 3D',
    'pause.memoryPaused': 'MEMORIA EN PAUSA · {seq}',
    'pause.switchSequence': 'Cambiar secuencia:',
    'pause.resume': 'REANUDAR MEMORIA',
    'pause.restart': 'REINICIAR SECUENCIA',
    'pause.titleScreen': 'PANTALLA DE TÍTULO',

    'complete.heading': 'SECUENCIA SINCRONIZADA',
    'complete.syncGrade': 'RANGO SINC',
    'complete.maxCombo': 'COMBO MÁX',
    'complete.feathers': 'PLUMAS',
    'complete.parkourMastery': 'MAESTRÍA PARKOUR',
    'complete.masteryGridKicker': 'MAESTRÍA DE LOS 8 MOVIMIENTOS DE PARKOUR',
    'complete.mastered': 'DOMINADO',
    'complete.unperformed': 'PENDIENTE',
    'complete.nextSequence': 'SIGUIENTE SECUENCIA',
    'complete.replaySequence': 'REPETIR SECUENCIA',
    'complete.memoryComplete': 'Memoria completada',

    'rotate.aria': 'Gira el dispositivo en horizontal',
    'rotate.title': 'GIRA EN HORIZONTAL',
    'rotate.subtitle': 'La vista panorámica ofrece visibilidad 3D completa con controles táctiles a dos pulgares.',
    'rotate.dismiss': 'Jugar en vertical de todos modos',

    'webgl.unavailable': 'Los gráficos WebGL no están disponibles o están desactivados en este navegador. Puedes abrir de inmediato la edición 2D Canvas ultrarrápida con los 8 movimientos de parkour y sin requisitos WebGL.',
    'webgl.play2d': 'JUGAR EDICIÓN 2D DEL DOSEL',

    'callout.perfectVault': 'VAULT PERFECTO',
    'callout.featherTitle': 'PLUMA DEL ANIMUS RECOGIDA',
    'callout.featherSubCount': 'Reliquia {collected} / {total} · +250 SINC',
    'callout.featherSub': 'Pluma de Águila Dorada · +250 SINC',
    'callout.checkpointTitle': 'PUNTO DE CONTROL DE MEMORIA',
    'callout.checkpointSub': 'Sincronización del Animus anclada',
    'callout.eagleOnTitle': 'VISTA DE ÁGUILA ACTIVA',
    'callout.eagleOffTitle': 'VISTA DE ÁGUILA DESACTIVADA',
    'callout.eagleOnSub': 'Vaults en oro · Cornisas en cian · Amenazas en carmesí',
    'callout.eagleOffSub': 'Volviendo al espectro del dosel',
    'callout.syncTitle': 'ATALAYA SINCRONIZADA',
    'callout.syncSub': '¡Salta desde la percha del águila hacia el pajar!',
    'callout.leapTitle': 'SALTO DE FE',
    'callout.leapSub': 'Nada es verdad · Todo está permitido',
    'callout.desyncTitle': 'DESINCRONIZADO',
    'callout.desyncSub': 'Restaurando último anclaje de memoria...',
    'callout.camChaseTitle': 'CÁMARA 3D PERSECUCIÓN',
    'callout.camSideTitle': 'CÁMARA 3D LATERAL',
    'callout.camChaseSub': 'Vista de asesino sobre el hombro · Arrastra el ratón para orbitar',
    'callout.camSideSub': 'Encuadre lateral del dosel · Pulsa TAB para cambiar',
    'callout.startFallbackSub': 'Domina los 8 movimientos de parkour y alcanza la Atalaya del Águila'
  })
});

// 8 Universal Parkour Moves — keep core move names recognizable across EN/CA/ES,
// while translating Creed Titles & Codex Descriptions idiomatically.
const MOVE_TEXT = Object.freeze({
  en: Object.freeze({
    backflip: Object.freeze({
      name: 'Backflip',
      shortName: 'Backflip',
      creedTitle: 'Shadow Ascent',
      description: 'Coiled vertical backward somersault launching 3.4m skyward to reach elevated stone balconies and evade traps.'
    }),
    frontflip: Object.freeze({
      name: 'Front Flip',
      shortName: 'Front Flip',
      creedTitle: 'Crimson Roll',
      description: 'Momentum-preserving forward somersault that clears jungle thorn briars and flows cleanly into an assassin roll.'
    }),
    sideflip: Object.freeze({
      name: 'Side Flip',
      shortName: 'Side Flip',
      creedTitle: 'Canopy Barrel',
      description: 'Tight 3D lateral barrel-roll tuck built to clear bronze temple spikes and snap cleanly onto narrow viaduct perches.'
    }),
    kong: Object.freeze({
      name: 'Kong',
      shortName: 'Kong',
      creedTitle: 'Primate Surge',
      description: 'Explosive Superman dive-vault driving both hands off carved stone altars to catapult across wide jungle chasms.'
    }),
    reverse: Object.freeze({
      name: 'Reverse',
      shortName: 'Reverse',
      creedTitle: 'Whirlwind Feint',
      description: '360-degree backward-sweeping vault delivering towering vertical lift onto upper aqueduct arches and temple decks.'
    }),
    gainer: Object.freeze({
      name: 'Gainer',
      shortName: 'Gainer',
      creedTitle: 'Moon-Kick Arc',
      description: 'Forward-soaring moon-kick backflip carving a blazing crescent arc across sun-drenched waterfall gorges.'
    }),
    cork: Object.freeze({
      name: 'Cork',
      shortName: 'Cork',
      creedTitle: 'Animus Helix',
      description: 'Master-tier off-axis twisting corkscrew trailing a twin cyan-and-gold Animus DNA helix at peak combo score.'
    }),
    thief: Object.freeze({
      name: 'Thief',
      shortName: 'Thief',
      creedTitle: 'Phantom Stride',
      description: 'Silky legs-first speed vault with a razor-low trajectory that preserves blistering momentum across colonnade rails.'
    })
  }),

  ca: Object.freeze({
    backflip: Object.freeze({
      name: 'Backflip',
      shortName: 'Backflip',
      creedTitle: "Ascens d'Ombra",
      description: 'Mortal enrere vertical que impulsa 3,4 m cap al cel per assolir balcons de pedra elevats i esquivar trampes.'
    }),
    frontflip: Object.freeze({
      name: 'Front Flip',
      shortName: 'Front Flip',
      creedTitle: 'Rodolament Carmesí',
      description: "Mortal endavant que conserva l'impuls, supera els esbarzers de la selva i enllaça amb un rodolament d'assassí."
    }),
    sideflip: Object.freeze({
      name: 'Side Flip',
      shortName: 'Side Flip',
      creedTitle: 'Tonel del Dossel',
      description: 'Gir lateral compacte en 3D pensat per superar les pues de bronze del temple i aterrar en cornises estretes.'
    }),
    kong: Object.freeze({
      name: 'Kong',
      shortName: 'Kong',
      creedTitle: 'Impuls Primat',
      description: 'Salt explosiu en planxa impulsant-se amb totes dues mans sobre altars de pedra per creuar abismes de la selva.'
    }),
    reverse: Object.freeze({
      name: 'Reverse',
      shortName: 'Reverse',
      creedTitle: 'Finta Remolí',
      description: "Vault giratori de 360 graus d'esquena que eleva amb potència cap als arcs superiors de l'aqüeducte i terrasses."
    }),
    gainer: Object.freeze({
      name: 'Gainer',
      shortName: 'Gainer',
      creedTitle: 'Arc de Lluna',
      description: 'Mortal enrere avançant amb puntada lunar que dibuixa un arc flamejant sobre les gorges assolellades de cascades.'
    }),
    cork: Object.freeze({
      name: 'Cork',
      shortName: 'Cork',
      creedTitle: "Hèlix de l'Animus",
      description: "Tirabuixó magistral fora d'eix que deixa una doble hèlix d'ADN cian i daurada amb puntuació màxima de combo."
    }),
    thief: Object.freeze({
      name: 'Thief',
      shortName: 'Thief',
      creedTitle: 'Pas Fantasma',
      description: 'Vault veloç entrant amb les cames per davant i trajectòria rasa per mantenir la màxima inèrcia sobre baranes.'
    })
  }),

  es: Object.freeze({
    backflip: Object.freeze({
      name: 'Backflip',
      shortName: 'Backflip',
      creedTitle: 'Ascenso de Sombra',
      description: 'Mortal atrás vertical que impulsa 3,4 m hacia el cielo para alcanzar balcones de piedra elevados y esquivar trampas.'
    }),
    frontflip: Object.freeze({
      name: 'Front Flip',
      shortName: 'Front Flip',
      creedTitle: 'Voltereta Carmesí',
      description: 'Mortal adelante que conserva el impulso, supera los zarzales de la selva y enlaza con una rodada de asesino.'
    }),
    sideflip: Object.freeze({
      name: 'Side Flip',
      shortName: 'Side Flip',
      creedTitle: 'Tonel del Dosel',
      description: 'Giro lateral compacto en 3D diseñado para superar las púas de bronce del templo y aterrizar en cornisas estrechas.'
    }),
    kong: Object.freeze({
      name: 'Kong',
      shortName: 'Kong',
      creedTitle: 'Impulso Primate',
      description: 'Salto explosivo en plancha impulsándose con ambas manos sobre altares de piedra para cruzar abismos selváticos.'
    }),
    reverse: Object.freeze({
      name: 'Reverse',
      shortName: 'Reverse',
      creedTitle: 'Finta Torbellino',
      description: 'Vault giratorio de 360 grados de espaldas que eleva con potencia hacia los arcos superiores del acueducto y terrazas.'
    }),
    gainer: Object.freeze({
      name: 'Gainer',
      shortName: 'Gainer',
      creedTitle: 'Arco Lunar',
      description: 'Mortal atrás avanzando con patada lunar que traza un arco ardiente sobre los desfiladeros de cascadas soleadas.'
    }),
    cork: Object.freeze({
      name: 'Cork',
      shortName: 'Cork',
      creedTitle: 'Hélice del Animus',
      description: 'Tirabuzón magistral fuera de eje que deja una doble hélice de ADN cian y dorada con máxima puntuación de combo.'
    }),
    thief: Object.freeze({
      name: 'Thief',
      shortName: 'Thief',
      creedTitle: 'Zancada Fantasma',
      description: 'Vault veloz entrando con las piernas por delante y trayectoria rasante para conservar el impulso sobre barandillas.'
    })
  })
});

const LEVEL_TEXT = Object.freeze({
  en: Object.freeze([
    Object.freeze({
      roman: 'I',
      seqBadge: 'SEQUENCE I',
      themeLabel: 'Dawn Canopy',
      cardTitle: 'I · Dawn Canopy',
      name: 'Sequence I: Dawn of the Canopy',
      hudLabel: 'SEQ I · DAWN OF THE CANOPY',
      subtitle: 'Sunlit Mayan Sanctuary — Master the Eight Creed Moves'
    }),
    Object.freeze({
      roman: 'II',
      seqBadge: 'SEQUENCE II',
      themeLabel: 'Emerald Aqueduct',
      cardTitle: 'II · Emerald Aqueduct',
      name: 'Sequence II: Emerald Aqueduct',
      hudLabel: 'SEQ II · EMERALD AQUEDUCT',
      subtitle: 'Jade Mist Viaducts — Dual-Tier Arches & Twin Waterfalls'
    }),
    Object.freeze({
      roman: 'III',
      seqBadge: 'SEQUENCE III',
      themeLabel: 'Crimson Sanctum',
      cardTitle: 'III · Crimson Sanctum',
      name: 'Sequence III: Crimson Eagle Sanctum',
      hudLabel: 'SEQ III · CRIMSON EAGLE SANCTUM',
      subtitle: 'Torchlit Twilight Citadel — Final Spire & Leap of Faith'
    })
  ]),

  ca: Object.freeze([
    Object.freeze({
      roman: 'I',
      seqBadge: 'SEQÜÈNCIA I',
      themeLabel: 'Alba del Dossel',
      cardTitle: 'I · Alba del Dossel',
      name: 'Seqüència I: Alba del Dossel',
      hudLabel: 'SEQ I · ALBA DEL DOSSEL',
      subtitle: 'Santuari maia assolellat — Domina els vuit moviments del Credo'
    }),
    Object.freeze({
      roman: 'II',
      seqBadge: 'SEQÜÈNCIA II',
      themeLabel: 'Aqüeducte Maragda',
      cardTitle: 'II · Aqüeducte Maragda',
      name: 'Seqüència II: Aqüeducte Maragda',
      hudLabel: 'SEQ II · AQÜEDUCTE MARAGDA',
      subtitle: 'Viaductes de boira jade — Arcs de doble nivell i cascades bessones'
    }),
    Object.freeze({
      roman: 'III',
      seqBadge: 'SEQÜÈNCIA III',
      themeLabel: 'Santuari Carmesí',
      cardTitle: 'III · Santuari Carmesí',
      name: "Seqüència III: Santuari de l'Àguila Carmesí",
      hudLabel: 'SEQ III · SANTUARI CARMESÍ',
      subtitle: 'Ciutadella crepuscular amb torxes — Agulla final i Salt de Fe'
    })
  ]),

  es: Object.freeze([
    Object.freeze({
      roman: 'I',
      seqBadge: 'SECUENCIA I',
      themeLabel: 'Alba del Dosel',
      cardTitle: 'I · Alba del Dosel',
      name: 'Secuencia I: Alba del Dosel',
      hudLabel: 'SEC I · ALBA DEL DOSEL',
      subtitle: 'Santuario maya soleado — Domina los ocho movimientos del Credo'
    }),
    Object.freeze({
      roman: 'II',
      seqBadge: 'SECUENCIA II',
      themeLabel: 'Acueducto Esmeralda',
      cardTitle: 'II · Acueducto Esmeralda',
      name: 'Secuencia II: Acueducto Esmeralda',
      hudLabel: 'SEC II · ACUEDUCTO ESMERALDA',
      subtitle: 'Viaductos de niebla jade — Arcos de doble nivel y cascadas gemelas'
    }),
    Object.freeze({
      roman: 'III',
      seqBadge: 'SECUENCIA III',
      themeLabel: 'Santuario Carmesí',
      cardTitle: 'III · Santuario Carmesí',
      name: 'Secuencia III: Santuario del Águila Carmesí',
      hudLabel: 'SEC III · SANTUARIO CARMESÍ',
      subtitle: 'Ciudadela crepuscular con antorchas — Aguja final y Salto de Fe'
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
    description: ''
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
    seqBadge: `SEQUENCE ${roman}`,
    themeLabel: '',
    cardTitle: `${roman}`,
    name: `Sequence ${roman}`,
    hudLabel: `SEQ ${roman}`,
    subtitle: ''
  };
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
  getLevelText
});

export default I18N;
