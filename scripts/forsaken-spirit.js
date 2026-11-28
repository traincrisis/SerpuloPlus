var ALLOW_SAME_TEAM_FOR_TEST = false;
var STAGE3_ALLOW_RESPAWN_FOR_TEST = false;
var RED_BLOCKS = 250;
var EYE_BLOCKS = 200;
var TRIGGER_BLOCKS = 50;

var EYE_SPAWN_INTERVAL = 0.5;
var EYE_LIFETIME = 1.0;
var EYE_FIXED_PX = 140;
var WINDOW_TAKEOVER_SEC = 3.0;

var STAGE2_EYE_WINDOW_RATIO = 0.82;
var STAGE2_DURATION_SEC = 21.10;

var STAGE3_TILE_SIZE = 32;
var STAGE3_PLAYER_SPEED = 43;
var STAGE3_PLAYER_RADIUS = 10;
var STAGE3_PLAYER_LEG_RADIUS = 4;
var STAGE3_PLAYER_LEG_OFFSET_Y = 4;
var STAGE3_PLAYER_FEET_HALF_WIDTH_PX = 6;
var STAGE3_PLAYER_FEET_HEIGHT_PX = 6;
var STAGE3_PLAYER_FEET_BOTTOM_OFFSET_PX = 17.6;
var STAGE3_MINE_HITBOX_RADIUS = 13.5;
var STAGE3_SPIRIT_SPAWN_OFFSET_TILES = 20;
var STAGE3_SPIRIT_SPEED_RATIO = 0.08;
var STAGE3_SPIRIT_ACCEL_INTERVAL_SEC = 5.0;
var STAGE3_SPIRIT_ACCEL_STEP = 2.65;
var STAGE3_SPIRIT_BUTTON_BOOST_SPEED = 34;
var STAGE3_WALK_FRAME_SEC = 0.1;
var STAGE3_SPIRIT_FRAME_SEC = 0.5;
var STAGE3_CAMERA_ZOOM = 2.25;

var STAGE3_RED_TILES = 22;
var STAGE3_AUDIO_RANGE_TILES = STAGE3_RED_TILES;
var STAGE3_EYE_TILES = 18;
var STAGE3_SPIRIT_RADIUS_PX = 240;
var STAGE3_CATCH_RADIUS_PX = STAGE3_SPIRIT_RADIUS_PX;
var STAGE3_BUTTON_RANGE_TILES = 5;

var STAGE4_FRAME1_DELAY_SEC = 3.0;
var STAGE4_RAMP_DURATION_SEC = 1.0;
var STAGE4_POST_MAX_WAIT_SEC = 2.0;
var STAGE4_FRAME2_DELAY_SEC = STAGE4_FRAME1_DELAY_SEC + STAGE4_RAMP_DURATION_SEC + STAGE4_POST_MAX_WAIT_SEC;
var STAGE4_DARKEN_DURATION_SEC = 21.10;
var STAGE4_QUIET_VOL = 0.15;
var STAGE4_MAX_VOL = 1.0;
var STAGE5_CURSOR_BLINK_SEC = 0.55;

var GREEK_LETTERS = ["Δ", "μ", "π", "Ω"];
var SPIRIT_NAME_TEMPLATE = "[scarlet]F???O???R???S???A???K???E???N S???P???I???R???I???T";
var SPIRIT_DESC_LENGTH = 60;
var spiritBootLoreApplied = false;
var forsakenSpiritUnitType = null;

var stage = 1;
var sequenceTriggered = false;
var windowHidden = false;
var windowHijacked = false;
var originalWindowTitle = null;
var prevHudShown = true;
var prevSceneVisible = true;
var prevInputProcessor = null;

var ambientSoundId = -1;
var customAmbientSound = null;
var spawnAlertSound = null;
var footstepSound = null;
var alertedUnitIds = {};
var activeEyes = [];
var eyeSpawnTimer = 0;
var lastFrameMs = 0;

var stage3AmbientSound = null;
var stage3AmbientSoundId = -1;
var wasMouseDown = false;

var stage2StartedAtMs = 0;
var helpUsSound = null;
var youDontKnowSound = null;
var helpUsId = -1;
var youDontKnowId = -1;
var helpUsMusic = null;
var youDontKnowMusic = null;
var stage2LoggedState = false;

var stage4ElapsedSec = 0;
var stage4Frame2Triggered = false;
var stage4DarkenStarted = false;
var stage4DarkenStartSec = 0;
var stage4Sound = null;
var stage4SoundId = -1;
var stage4HelpUsSound = null;
var stage4HelpUsSoundId = -1;
var stage4HelpUsMusic = null;
var stage4ExitReady = false;
var stage5CursorTimer = 0;
var stage5CursorVisible = true;

var eyeRegion = null;
var eyeTexture = null;
var vignetteData = null;
var floorTileData = null;
var wallTileData = null;
var hazardTileData = null;
var buttonTileData = null;
var playerBarData = null;
var spiritBarData = null;
var fsPlayerRegions = {};
var fsPlayerTextures = [];
var fsSpiritRegions = [];
var fsSpiritTextures = [];
var fsSleepParalysisRegions = [];
var fsSleepParalysisTextures = [];
var stage3SpritesLoaded = false;
var stage4SpritesLoaded = false;

var prevMusicVol = null;
var prevSfxVol = null;
var prevAmbientVol = null;

// 0 = walkable floor, 1 = wall, 2 = instakill/stage4 area, 3 = button, 4 = player spawn (-> 0 at runtime)
var STAGE3_MAZE = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,2,2,2,2,2,2,2,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,2,2,2,2,2,2,1,1,1,1,1,1,1,1,1,2,1,1,1,1,1,1,1,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,2,0,2,0,0,0,0,0,0,0,1,0,0,0,1,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,1,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,1],
    [1,0,4,0,1,0,0,0,1,0,0,0,1,0,0,0,2,0,0,0,2,0,0,0,0,0,0,1,0,0,0,1,1,1,1,1,1,1,1,1,0,0,0,0,0,2,0,0,0,2,0,0,0,1,0,1,0,1,0,1,0,1,0,1,1,1,1,1,1,1,1,1,1,0,1,0,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,2,0,0,0,2,0,0,0,2,0,0,0,2,0,0,0,1,1,1,1,1,0,1,1,1,1,1,1,1,1,1,1,1,0,1,1,1,1,1,1,1,1,0,0,0,2,0,0,0,2,0,0,0,2,0,0,3,0,1],
    [1,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,2,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,2,0,0,0,2,0,2,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,1,0,1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,1,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,1,1,1,2,1,1,1,1,1,1,1,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,1,1,1,1,1,1,1,2,1,1,1,1,1]
];

var stage3Grid = [];

var stage3Game = {
    active: false,
    phase: "playing",
    playerX: 0,
    playerY: 0,
    dirX: 0,
    walkAnimY: 0,
    walkTimer: 0,
    spiritX: 0,
    spiritY: 0,
    spiritSpeed: 0,
    spiritAnimX: 0,
    spiritAnimTimer: 0,
    spiritAccelTimer: 0,
    eyeSpawnTimer: 0,
    camX: 0,
    camY: 0,
    lastMs: 0,
    deadTimer: 0,
    buttonPressCount: 0,
    buttonX: 0,
    buttonY: 0
};

function logDebug(_msg) {}

function randomGreekLetter() {
    var idx = Math.floor(Math.random() * GREEK_LETTERS.length);
    return GREEK_LETTERS[idx];
}

function fillQuestionMarksWithGreek(template) {
    var out = "";
    for (var i = 0; i < template.length; i++) {
        var ch = template.charAt(i);
        out += (ch === "?") ? randomGreekLetter() : ch;
    }
    return out;
}

function generateGreekDescription(length) {
    var desc = "";
    for (var i = 0; i < length; i++) {
        desc += randomGreekLetter();
    }
    return desc;
}

function findForsakenSpiritUnitType() {
    if (forsakenSpiritUnitType != null) return forsakenSpiritUnitType;

    var candidates = [
        "serpuloplus-forsaken-spirit",
        "forsaken-spirit"
    ];

    try {
        var unitContentType = (typeof ContentType !== "undefined" && ContentType.unit)
            ? ContentType.unit
            : Packages.mindustry.ctype.ContentType.unit;

        if (Vars.content && Vars.content.getByName) {
            for (var i = 0; i < candidates.length; i++) {
                var found = Vars.content.getByName(unitContentType, candidates[i]);
                if (found != null) {
                    forsakenSpiritUnitType = found;
                    return found;
                }
            }
        }

        if (Vars.content && Vars.content.units) {
            var matched = null;
            Vars.content.units().each(function(ut) {
                if (matched != null || !ut || !ut.name) return;
                if (ut.name === "serpuloplus-forsaken-spirit" || ut.name.endsWith("-forsaken-spirit")) {
                    matched = ut;
                }
            });
            if (matched != null) {
                forsakenSpiritUnitType = matched;
                return matched;
            }
        }
    } catch (e) {}

    return null;
}

function applyForsakenSpiritBootLore() {
    if (spiritBootLoreApplied) return;
    var ut = findForsakenSpiritUnitType();
    if (!ut) return;

    spiritBootLoreApplied = true;
    ut.localizedName = fillQuestionMarksWithGreek(SPIRIT_NAME_TEMPLATE);
    ut.description = generateGreekDescription(SPIRIT_DESC_LENGTH);
}

function getDeltaSeconds() {
    var now = Date.now();
    if (lastFrameMs <= 0) lastFrameMs = now;
    var dt = (now - lastFrameMs) / 1000;
    lastFrameMs = now;
    if (dt < 0) dt = 0;
    if (dt > 0.1) dt = 0.1;
    return dt;
}

function getKeyCode(name) {
    try {
        if (typeof KeyCode !== "undefined" && KeyCode[name] != null) return KeyCode[name];
    } catch (e) {}
    try {
        return Packages.arc.input.KeyCode[name];
    } catch (e2) {}
    return null;
}

function getLayerMax() {
    try {
        if (typeof Layer !== "undefined" && Layer.max != null) return Layer.max;
    } catch (e) {}
    try {
        return Packages.mindustry.graphics.Layer.max;
    } catch (e2) {}
    return 100;
}

function getColor(name) {
    try {
        if (typeof Color !== "undefined" && Color[name] != null) return Color[name];
    } catch (e) {}
    try {
        return Packages.arc.graphics.Color[name];
    } catch (e2) {}
    return null;
}

function colorFromHex(hex) {
    try {
        if (typeof Color !== "undefined" && Color.valueOf) return Color.valueOf(hex);
    } catch (e) {}
    try {
        return Packages.arc.graphics.Color.valueOf(hex);
    } catch (e2) {}
    return getColor("white");
}

function getFallbackSound() {
    try {
        if (typeof Sounds !== "undefined") {
            if (Sounds.alarm) return Sounds.alarm;
            if (Sounds.hum) return Sounds.hum;
            if (Sounds.loop) return Sounds.loop;
            if (Sounds.wind) return Sounds.wind;
        }
    } catch (e) {}
    try {
        var s = Packages.mindustry.gen.Sounds;
        if (s.alarm) return s.alarm;
        if (s.hum) return s.hum;
        if (s.loop) return s.loop;
    } catch (e2) {}
    return null;
}

function newTexture(file) {
    try {
        if (typeof Texture !== "undefined") return new Texture(file);
    } catch (e) {}
    return new Packages.arc.graphics.Texture(file);
}

function newTextureRegion(tex) {
    try {
        if (typeof TextureRegion !== "undefined") return new TextureRegion(tex);
    } catch (e) {}
    return new Packages.arc.graphics.g2d.TextureRegion(tex);
}

function isOutsideGridTile(ix, iy) {
    if (!stage3Grid || stage3Grid.length === 0) return true;
    if (iy < 0 || iy >= stage3Grid.length) return true;
    var row = stage3Grid[iy];
    if (!row || row.length === 0) return true;
    if (ix < 0 || ix >= row.length) return true;
    return false;
}

function getMazeTile(tx, ty) {
    var ix = Math.floor(tx);
    var iy = Math.floor(ty);
    if (isOutsideGridTile(ix, iy)) return 1;
    return stage3Grid[iy][ix];
}

function getStage3PlayerFeetBoxAt(px, py) {
    var bottomY = py + STAGE3_PLAYER_FEET_BOTTOM_OFFSET_PX;
    var topY = bottomY - STAGE3_PLAYER_FEET_HEIGHT_PX;
    var centerY = (topY + bottomY) * 0.5;
    return {
        minX: px - STAGE3_PLAYER_FEET_HALF_WIDTH_PX,
        maxX: px + STAGE3_PLAYER_FEET_HALF_WIDTH_PX,
        minY: topY,
        maxY: bottomY,
        centerX: px,
        centerY: centerY,
        r: Math.max(STAGE3_PLAYER_FEET_HALF_WIDTH_PX, STAGE3_PLAYER_FEET_HEIGHT_PX * 0.5)
    };
}

function getStage3PlayerLegsHitbox() {
    var feet = getStage3PlayerFeetBoxAt(stage3Game.playerX, stage3Game.playerY);
    return {
        x: feet.centerX,
        y: feet.centerY,
        r: feet.r
    };
}

function getStage3SpiritSizePx() {
    var screenH = 720;
    try {
        if (!Vars.headless && Core.graphics != null) {
            screenH = Math.max(1, Core.graphics.getHeight());
        }
    } catch (e) {}
    return Math.max(STAGE3_SPIRIT_RADIUS_PX * 2 * STAGE3_CAMERA_ZOOM, screenH * 1.15);
}

function getStage3SpiritHitboxRadius() {
    var visualRadiusPx = getStage3SpiritSizePx() * 0.5;
    return visualRadiusPx / STAGE3_CAMERA_ZOOM;
}

function findStage3Spawn() {
    for (var r = 0; r < STAGE3_MAZE.length; r++) {
        for (var c = 0; c < STAGE3_MAZE[r].length; c++) {
            if (STAGE3_MAZE[r][c] === 4) {
                return { tx: c + 0.5, ty: r + 0.5 };
            }
        }
    }
    return { tx: 2.5, ty: 2.5 };
}

function findStage3Button() {
    for (var r = 0; r < STAGE3_MAZE.length; r++) {
        for (var c = 0; c < STAGE3_MAZE[r].length; c++) {
            if (STAGE3_MAZE[r][c] === 3) {
                return { x: (c + 0.5) * STAGE3_TILE_SIZE, y: (r + 0.5) * STAGE3_TILE_SIZE };
            }
        }
    }
    return { x: 147.5 * STAGE3_TILE_SIZE, y: 2.5 * STAGE3_TILE_SIZE };
}

function initStage3Game() {
    stage3Grid = [];
    for (var r = 0; r < STAGE3_MAZE.length; r++) {
        var rowCopy = [];
        for (var c = 0; c < STAGE3_MAZE[r].length; c++) {
            rowCopy.push(STAGE3_MAZE[r][c] === 4 ? 0 : STAGE3_MAZE[r][c]);
        }
        stage3Grid.push(rowCopy);
    }

    var spawn = findStage3Spawn();
    var btn = findStage3Button();
    var startX = spawn.tx * STAGE3_TILE_SIZE;
    var startY = spawn.ty * STAGE3_TILE_SIZE;

    // Spawn 20 tiles to the left of the player spawn, out of bounds before entering the level
    var spiritTileX = spawn.tx - STAGE3_SPIRIT_SPAWN_OFFSET_TILES;

    stage3Game.active = true;
    stage3Game.phase = "playing";
    stage3Game.playerX = startX;
    stage3Game.playerY = startY;
    stage3Game.dirX = 0;
    stage3Game.walkAnimY = 0;
    stage3Game.walkTimer = 0;

    stage3Game.spiritX = spiritTileX * STAGE3_TILE_SIZE;
    stage3Game.spiritY = spawn.ty * STAGE3_TILE_SIZE;
    stage3Game.spiritSpeed = STAGE3_PLAYER_SPEED * STAGE3_SPIRIT_SPEED_RATIO;
    stage3Game.spiritAnimX = 0;
    stage3Game.spiritAnimTimer = 0;
    stage3Game.spiritAccelTimer = 0;

    stage3Game.eyeSpawnTimer = 0;
    activeEyes = [];
    stage3Game.camX = startX;
    stage3Game.camY = startY;
    stage3Game.lastMs = Date.now();
    stage3Game.deadTimer = 0;
    stage3Game.buttonPressCount = 0;
    stage3Game.buttonX = btn.x;
    stage3Game.buttonY = btn.y;
    wasMouseDown = false;
}

function respawnStage3ForTest() {
    stage = 3;
    stopStage3Ambient();
    setGamePausedState(false);
    forceAudioOn();
    lockAllInputsAndUi();
    initStage3Game();
    ensureStage3AmbientLoaded();
}

function findSerpuloMod() {
    var mod = null;
    try {
        if (Vars.mods && Vars.mods.getMod) {
            mod = Vars.mods.getMod("serpuloplus");
        }
    } catch (e) {}

    if (mod == null && Vars.mods && Vars.mods.list) {
        try {
            Vars.mods.list().each(function(m) {
                if (mod != null) return;
                if (m && m.file && (
                    m.file.child("sprites/extras/forbidden-eye.png").exists() ||
                    m.file.child("sounds/help-us.ogg").exists() ||
                    m.file.child("sounds/you-dont-know-who-i-am.ogg").exists()
                )) {
                    mod = m;
                }
            });
        } catch (e2) {}
    }
    return mod;
}

function loadAudioAsset(baseName) {
    var mod = findSerpuloMod();
    var exts = [".ogg", ".mp3", ".wav"];

    if (mod && mod.file) {
        for (var i = 0; i < exts.length; i++) {
            var rel = "sounds/" + baseName + exts[i];
            try {
                var f = mod.file.child(rel);
                if (f && f.exists()) {
                    if (Core.audio && Core.audio.newSound) {
                        var s = Core.audio.newSound(f);
                        if (s != null) {
                            return s;
                        }
                    }
                }
            } catch (eFile) {}
        }
    }

    try {
        if (Vars.tree && Vars.tree.loadSound) {
            var sTree = Vars.tree.loadSound(baseName);
            if (sTree != null) {
                return sTree;
            }
        }
    } catch (eTree) {}

    return null;
}

function loadMusicAsset(baseName) {
    var mod = findSerpuloMod();
    if (!mod || !mod.file || !Core.audio || !Core.audio.newMusic) return null;
    var exts = [".ogg", ".mp3", ".wav"];
    for (var i = 0; i < exts.length; i++) {
        try {
            var f = mod.file.child("sounds/" + baseName + exts[i]);
            if (f && f.exists()) {
                var m = Core.audio.newMusic(f);
                if (m != null) return m;
            }
        } catch (e) {}
    }
    return null;
}

function playSoundSafe(snd, vol, pitch, pan) {
    if (!snd || Vars.headless) return -1;
    forceAudioOn();
    var v = (vol == null) ? 1.0 : Math.max(0.01, Math.min(1.5, vol));
    var p = (pitch == null) ? 1.0 : pitch;
    var pn = (pan == null) ? 0 : pan;
    try {
        return snd.play(v, p, pn);
    } catch (e1) {
        try {
            return snd.play(v);
        } catch (e2) {
            try {
                return snd.play();
            } catch (e3) {
                return -1;
            }
        }
    }
}

function playMusicSafe(m, vol, looping) {
    if (!m) return false;
    try {
        m.setLooping(!!looping);
        m.setVolume(vol == null ? 1.0 : Math.max(0.01, Math.min(1.5, vol)));
        m.play();
        return true;
    } catch (e) {
        return false;
    }
}

function ensureAmbientLoaded() {
    if (customAmbientSound != null) return customAmbientSound;
    customAmbientSound = loadAudioAsset("you-dont-know-who-i-am");
    if (customAmbientSound == null) {
        customAmbientSound = getFallbackSound();
    }
    return customAmbientSound;
}

function ensureStage3AmbientLoaded() {
    if (stage3AmbientSound != null) return stage3AmbientSound;
    stage3AmbientSound = loadAudioAsset("you-dont-know-who-i-am");
    if (stage3AmbientSound == null) stage3AmbientSound = ensureAmbientLoaded();
    if (stage3AmbientSound == null) stage3AmbientSound = getFallbackSound();
    return stage3AmbientSound;
}

function stopStage3Ambient() {
    if (stage3AmbientSoundId != -1) {
        try { if (Core.audio != null && Core.audio.stop) Core.audio.stop(stage3AmbientSoundId); } catch (e) {}
        stage3AmbientSoundId = -1;
    }
    try {
        if (stage3AmbientSound && typeof stage3AmbientSound.stop === "function") {
            stage3AmbientSound.stop();
        }
    } catch (e2) {}
}

function updateStage3ProximitySound(intensity) {
    if (Vars.headless || Core.audio == null) return;
    if (stage !== 3 || stage3Game.phase !== "playing" || intensity <= 0.001) {
        stopStage3Ambient();
        return;
    }

    var vol = Math.max(0.05, Math.min(1.5, intensity * 1.5));
    var snd = ensureStage3AmbientLoaded();
    if (!snd) return;

    if (stage3AmbientSoundId == -1) {
        stage3AmbientSoundId = playSoundSafe(snd, vol, 1.0, 0);
        try {
            if (stage3AmbientSoundId != -1 && Core.audio.setLooping) {
                Core.audio.setLooping(stage3AmbientSoundId, true);
            }
        } catch (eL) {}
    }
    if (stage3AmbientSoundId != -1) {
        try {
            if (Core.audio.setVolume) Core.audio.setVolume(stage3AmbientSoundId, vol);
            if (Core.audio.setPitch) Core.audio.setPitch(stage3AmbientSoundId, 1.0);
        } catch (eV) {}
    }
}

function ensureSpawnSoundLoaded() {
    if (spawnAlertSound != null) return spawnAlertSound;
    spawnAlertSound = loadAudioAsset("help-us");
    if (spawnAlertSound == null) spawnAlertSound = getFallbackSound();
    return spawnAlertSound;
}

function ensureFootstepSoundLoaded() {
    if (footstepSound != null) return footstepSound;
    footstepSound = loadAudioAsset("footstep");
    return footstepSound;
}

function playFootstepSound() {
    var snd = ensureFootstepSoundLoaded();
    if (!snd) return;
    playSoundSafe(snd, 1.0, 1.0, 0);
}

function ensureEyeSpriteLoaded() {
    if (eyeRegion != null) return eyeRegion;
    if (Vars.headless) return null;
    try {
        var mod = findSerpuloMod();
        var imgFile = mod ? mod.file.child("sprites/extras/forbidden-eye.png") : null;
        if (imgFile && imgFile.exists()) {
            eyeTexture = newTexture(imgFile);
            eyeRegion = newTextureRegion(eyeTexture);
        }
    } catch (e) {}
    return eyeRegion;
}

function loadOptionalSprite(mod, relPaths) {
    if (!mod || !mod.file) return null;
    var list = (relPaths instanceof Array) ? relPaths : [relPaths];
    for (var i = 0; i < list.length; i++) {
        try {
            var f = mod.file.child(list[i]);
            if (f && f.exists()) {
                var tex = newTexture(f);
                return { tex: tex, region: newTextureRegion(tex) };
            }
        } catch (e) {}
    }
    return null;
}

function ensureStage3SpritesLoaded() {
    if (stage3SpritesLoaded || Vars.headless) return;
    stage3SpritesLoaded = true;
    var mod = findSerpuloMod();
    if (!mod) return;

    vignetteData = loadOptionalSprite(mod, ["sprites/extras/fs-vignette.png", "sprites/extras/vignette.png"]);
    floorTileData = loadOptionalSprite(mod, ["sprites/extras/fs-floor.png", "sprites/extras/fs-tile-floor.png"]);
    wallTileData = loadOptionalSprite(mod, ["sprites/extras/fs-wall.png", "sprites/extras/fs-tile-wall.png"]);
    hazardTileData = loadOptionalSprite(mod, ["sprites/extras/fs-hazard.png", "sprites/extras/fs-kill.png"]);
    buttonTileData = loadOptionalSprite(mod, ["sprites/extras/fs-button.png", "sprites/extras/fs-end.png"]);
    playerBarData = loadOptionalSprite(mod, ["sprites/extras/fs-player-bar.png"]);
    spiritBarData = loadOptionalSprite(mod, ["sprites/extras/fs-fs-bar.png"]);

    for (var x = 0; x <= 3; x++) {
        for (var y = 0; y <= 4; y++) {
            var loadedP = loadOptionalSprite(mod, "sprites/extras/fs-player" + x + "-" + y + ".png");
            if (loadedP) {
                fsPlayerTextures.push(loadedP.tex);
                fsPlayerRegions[x + "-" + y] = loadedP.region;
            }
        }
    }

    for (var sx = 0; sx <= 2; sx++) {
        var loadedS = loadOptionalSprite(mod, "sprites/extras/fs-fs" + sx + ".png");
        if (loadedS) {
            fsSpiritTextures.push(loadedS.tex);
            fsSpiritRegions[sx] = loadedS.region;
        }
    }
}

function ensureStage4SpritesLoaded() {
    if (stage4SpritesLoaded || Vars.headless) return;
    stage4SpritesLoaded = true;
    var mod = findSerpuloMod();
    if (!mod) return;

    for (var i = 0; i <= 2; i++) {
        var loaded = loadOptionalSprite(mod, [
            "sprites/extras/fs-sleep-paralysis" + i + ".jpeg",
            "sprites/extras/fs-sleep-paralysis" + i + ".jpg",
            "sprites/extras/fs-sleep-paralysis" + i + ".png"
        ]);
        if (loaded) {
            fsSleepParalysisTextures.push(loaded.tex);
            fsSleepParalysisRegions[i] = loaded.region;
        }
    }
}

function ensureStage4SoundLoaded() {
    if (stage4Sound != null) return stage4Sound;
    stage4Sound = loadAudioAsset("you-dont-know-who-i-am");
    if (stage4Sound == null) stage4Sound = ensureStage3AmbientLoaded();
    if (stage4Sound == null) stage4Sound = getFallbackSound();
    return stage4Sound;
}

function ensureStage4HelpUsLoaded() {
    if (stage4HelpUsSound == null) {
        stage4HelpUsSound = loadAudioAsset("help-us");
        if (stage4HelpUsSound == null) stage4HelpUsSound = ensureSpawnSoundLoaded();
    }
    if (stage4HelpUsMusic == null) {
        stage4HelpUsMusic = loadMusicAsset("help-us");
    }
}

function stopStage4Sound() {
    if (stage4SoundId != -1) {
        try { if (Core.audio != null && Core.audio.stop) Core.audio.stop(stage4SoundId); } catch (e) {}
        stage4SoundId = -1;
    }
    try {
        if (stage4Sound && typeof stage4Sound.stop === "function") {
            stage4Sound.stop();
        }
    } catch (e2) {}

    if (stage4HelpUsSoundId != -1) {
        try { if (Core.audio != null && Core.audio.stop) Core.audio.stop(stage4HelpUsSoundId); } catch (e3) {}
        stage4HelpUsSoundId = -1;
    }
    try {
        if (stage4HelpUsSound && typeof stage4HelpUsSound.stop === "function") {
            stage4HelpUsSound.stop();
        }
    } catch (e4) {}
    try {
        if (stage4HelpUsMusic) stage4HelpUsMusic.stop();
    } catch (e5) {}
}

function setStage4SoundVolume(vol) {
    var clamped = Math.max(0.01, Math.min(1.5, vol));
    if (stage4SoundId != -1) {
        try {
            if (Core.audio != null && Core.audio.setVolume) Core.audio.setVolume(stage4SoundId, clamped);
        } catch (e) {}
    }
    try {
        if (stage4Sound && typeof stage4Sound.setVolume === "function") {
            stage4Sound.setVolume(clamped);
        }
    } catch (e2) {}
}

function startStage4Sound(vol) {
    stopStage4Sound();
    var snd = ensureStage4SoundLoaded();
    if (!snd) return;
    stage4SoundId = playSoundSafe(snd, vol, 1.0, 0);
    try {
        if (stage4SoundId != -1 && Core.audio != null && Core.audio.setLooping) {
            Core.audio.setLooping(stage4SoundId, true);
        }
    } catch (e) {}
}

function startStage4HelpUsDuringDarken() {
    stopStage4Sound();
    ensureStage4HelpUsLoaded();

    if (stage4HelpUsMusic) {
        if (playMusicSafe(stage4HelpUsMusic, STAGE4_MAX_VOL, true)) {
            return;
        }
    }

    if (stage4HelpUsSound) {
        stage4HelpUsSoundId = playSoundSafe(stage4HelpUsSound, STAGE4_MAX_VOL, 1.0, 0);
        try {
            if (stage4HelpUsSoundId != -1 && Core.audio != null && Core.audio.setLooping) {
                Core.audio.setLooping(stage4HelpUsSoundId, true);
            }
        } catch (e) {}
    }
}

function isTargetUnit(u, player) {
    if (!u || !u.type) return false;
    if (player && u === player) return false;
    var spiritType = findForsakenSpiritUnitType();
    if (!spiritType || u.type !== spiritType) return false;
    if (ALLOW_SAME_TEAM_FOR_TEST) return true;
    return player != null && u.team != player.team;
}

function playGlobalSpawnSoundForUnit(u) {
    if (stage !== 1 || !u || sequenceTriggered || windowHidden || windowHijacked) return;
    if (alertedUnitIds[u.id]) return;
    alertedUnitIds[u.id] = true;

    var snd = ensureSpawnSoundLoaded();
    if (!snd) return;
    playSoundSafe(snd, 1.0, 1.0, 0);
}

function clearStage1AudioLoops() {
    if (ambientSoundId != -1) {
        try { if (Core.audio != null && Core.audio.stop) Core.audio.stop(ambientSoundId); } catch (e) {}
        ambientSoundId = -1;
    }
    try {
        if (customAmbientSound && typeof customAmbientSound.stop === "function") {
            customAmbientSound.stop();
        }
    } catch (e2) {}
}

function stopStage2Sounds() {
    try { if (helpUsMusic) helpUsMusic.stop(); } catch (e) {}
    try { if (youDontKnowMusic) youDontKnowMusic.stop(); } catch (e) {}
    try { if (helpUsSound && typeof helpUsSound.stop === "function") helpUsSound.stop(); } catch (e) {}
    try { if (youDontKnowSound && typeof youDontKnowSound.stop === "function") youDontKnowSound.stop(); } catch (e) {}
    try {
        if (Core.audio != null) {
            if (helpUsId != -1) Core.audio.stop(helpUsId);
            if (youDontKnowId != -1) Core.audio.stop(youDontKnowId);
        }
    } catch (e2) {}
    helpUsId = -1;
    youDontKnowId = -1;
}

function stopAllStageSounds() {
    clearStage1AudioLoops();
    stopStage3Ambient();
    stopStage2Sounds();
    stopStage4Sound();
}

function restoreAudioVolumes() {
    try {
        if (Core.settings != null) {
            if (prevMusicVol != null) { Core.settings.put("musicvol", prevMusicVol); prevMusicVol = null; }
            if (prevSfxVol != null) { Core.settings.put("sfxvol", prevSfxVol); prevSfxVol = null; }
            if (prevAmbientVol != null) { Core.settings.put("ambientvol", prevAmbientVol); prevAmbientVol = null; }
        }
    } catch (e) {}
}

function forceAudioOn() {
    if (Vars.headless) return;
    try {
        if (Core.settings != null) {
            if (prevSfxVol == null) prevSfxVol = Core.settings.getInt("sfxvol", 100);
            if (prevAmbientVol == null) prevAmbientVol = Core.settings.getInt("ambientvol", 100);
            if (prevMusicVol == null) prevMusicVol = Core.settings.getInt("musicvol", 100);
            Core.settings.put("sfxvol", 100);
            Core.settings.put("ambientvol", 100);
            Core.settings.put("musicvol", 100);
        }
    } catch (e) {}
    try {
        if (Core.audio != null) {
            Core.audio.soundVolume = 1.0;
            if (Core.audio.soundBus != null && Core.audio.soundBus.setVolume) {
                Core.audio.soundBus.setVolume(1.0);
            }
            if (Core.audio.musicBus != null && Core.audio.musicBus.setVolume) {
                Core.audio.musicBus.setVolume(1.0);
            }
        }
    } catch (e2) {}
}

function stopStage1MusicOnly() {
    if (stage !== 1) return;
    clearStage1AudioLoops();
    try {
        if (Vars.control && Vars.control.sound && Vars.control.sound.currentMusic != null) {
            Vars.control.sound.currentMusic.stop();
        }
    } catch (e) {}
}

function lockAllInputsAndUi() {
    if (Vars.headless) return;
    try {
        if (Vars.ui && Vars.ui.hudfrag) Vars.ui.hudfrag.shown = false;
        if (Vars.ui && Vars.ui.paused && Vars.ui.paused.isShown && Vars.ui.paused.isShown()) Vars.ui.paused.hide();
    } catch (e) {}
    try {
        if (Core.scene && Core.scene.root) Core.scene.root.visible = false;
    } catch (e2) {}
    try {
        if (Core.input != null) {
            if (prevInputProcessor == null) prevInputProcessor = Core.input.getInputProcessor();
            Core.input.setInputProcessor(null);
            if (Core.input.getProcessors) Core.input.getProcessors().clear();
        }
    } catch (e3) {}
}

function restoreWindowTitle() {
    if (Vars.headless || Core.graphics == null) return;
    if (originalWindowTitle != null) {
        try { Core.graphics.setTitle(originalWindowTitle); } catch (e) {}
    }
}

function restoreInputAndHud() {
    if (Vars.headless) return;
    try { if (Core.scene && Core.scene.root) Core.scene.root.visible = prevSceneVisible; } catch (e) {}
    try {
        if (prevInputProcessor != null && Core.input != null) {
            Core.input.setInputProcessor(prevInputProcessor);
            prevInputProcessor = null;
        }
    } catch (e2) {}
    try { if (Vars.ui && Vars.ui.hudfrag) Vars.ui.hudfrag.shown = prevHudShown; } catch (e3) {}
}

function resetSpiritState() {
    stage = 1;
    sequenceTriggered = false;
    windowHidden = false;
    windowHijacked = false;
    stage2StartedAtMs = 0;
    stage3Game.active = false;
    stage3Game.phase = "playing";
    stage4ElapsedSec = 0;
    stage4Frame2Triggered = false;
    stage4DarkenStarted = false;
    stage4DarkenStartSec = 0;
    stage4ExitReady = false;
    stage5CursorTimer = 0;
    stage5CursorVisible = true;
    activeEyes = [];
    eyeSpawnTimer = 0;
    alertedUnitIds = {};
    wasMouseDown = false;
    stopAllStageSounds();
    restoreAudioVolumes();
    restoreWindowTitle();
    restoreInputAndHud();
}

function spawnEyeOverlay() {
    activeEyes.push({
        oxRatio: (Math.random() - 0.5) * 0.76,
        oyRatio: (Math.random() - 0.5) * 0.76,
        age: 0
    });
}

function updateAndPruneEyes(dt, canSpawn, spawnIntensity) {
    for (var i = activeEyes.length - 1; i >= 0; i--) {
        activeEyes[i].age += dt;
        if (activeEyes[i].age >= EYE_LIFETIME) {
            activeEyes.splice(i, 1);
        }
    }

    if (canSpawn && spawnIntensity > 0) {
        eyeSpawnTimer += dt;
        while (eyeSpawnTimer >= EYE_SPAWN_INTERVAL) {
            eyeSpawnTimer -= EYE_SPAWN_INTERVAL;
            spawnEyeOverlay();
        }
    } else {
        eyeSpawnTimer = 0;
    }
}

function drawActiveEyes(camX, camY, camW, camH, worldPerPixel, proximityIntensity) {
    if (activeEyes.length <= 0) return;
    var eyeReg = ensureEyeSpriteLoaded();
    if (eyeReg == null) return;

    var fixedWorldSize = EYE_FIXED_PX * worldPerPixel;
    var proximityAlpha = Math.max(0.15, Math.min(1.0, 0.2 + proximityIntensity * 0.8));

    for (var eIdx = 0; eIdx < activeEyes.length; eIdx++) {
        var eye = activeEyes[eIdx];
        var ageFrac = Math.min(1, Math.max(0, eye.age / EYE_LIFETIME));
        var fadeOut = 1 - ageFrac;
        if (fadeOut <= 0.01) continue;

        var drawX = camX + eye.oxRatio * camW;
        var drawY = camY + eye.oyRatio * camH;
        Draw.color(getColor("white"));
        Draw.alpha(proximityAlpha * fadeOut);
        Draw.rect(eyeReg, drawX, drawY, fixedWorldSize, fixedWorldSize, 0);
    }
}

function playStage2SoundDirect(sound) {
    return playSoundSafe(sound, 1.0, 1.0, 0);
}

function enterStage2() {
    if (stage !== 1) return;
    stage = 2;
    activeEyes = [];
    eyeSpawnTimer = 0;
    clearStage1AudioLoops();
    lockAllInputsAndUi();
    ensureEyeSpriteLoaded();

    stage2StartedAtMs = Date.now();
    stage2LoggedState = false;
    forceAudioOn();

    helpUsMusic = loadMusicAsset("help-us");
    youDontKnowMusic = loadMusicAsset("you-dont-know-who-i-am");
    var okA = playMusicSafe(helpUsMusic, 1.0, false);
    var okB = playMusicSafe(youDontKnowMusic, 1.0, false);

    if (!okA) {
        helpUsSound = loadAudioAsset("help-us");
        if (helpUsSound == null) helpUsSound = getFallbackSound();
        helpUsId = playStage2SoundDirect(helpUsSound);
    }
    if (!okB) {
        youDontKnowSound = loadAudioAsset("you-dont-know-who-i-am");
        if (youDontKnowSound == null) youDontKnowSound = getFallbackSound();
        youDontKnowId = playStage2SoundDirect(youDontKnowSound);
    }
}

function enterStage3() {
    if (stage === 3) return;
    stage = 3;
    stopAllStageSounds();
    setGamePausedState(false);
    forceAudioOn();
    lockAllInputsAndUi();
    ensureEyeSpriteLoaded();
    ensureStage3SpritesLoaded();
    ensureStage4SpritesLoaded();
    ensureFootstepSoundLoaded();
    initStage3Game();
    ensureStage3AmbientLoaded();
}

function enterStage5() {
    if (stage === 5) return;
    stage = 5;
    stage3Game.phase = "stage5";
    activeEyes = [];
    stage4ExitReady = false;
    stage5CursorTimer = 0;
    stage5CursorVisible = true;
    stopAllStageSounds();
    lockAllInputsAndUi();
    setGamePausedState(true);

    // Require a fresh key/mouse press after entering Stage 5 so held keys from Stage 4 do not immediately quit
    Timer.schedule(function() {
        if (stage === 5) stage4ExitReady = true;
    }, 0.15);
}

function exitGameFromStage5() {
    try { stopAllStageSounds(); } catch (e) {}
    try { restoreAudioVolumes(); } catch (e2) {}
    try { restoreWindowTitle(); } catch (e3) {}
    try {
        if (!Vars.headless && Core.app != null) {
            if (Core.app.exit) Core.app.exit();
            else if (Core.app.post) Core.app.post(function() { if (Core.app.exit) Core.app.exit(); });
        }
    } catch (e4) {
        try { java.lang.System.exit(0); } catch (e5) {}
    }
}

function enterStage4() {
    if (STAGE3_ALLOW_RESPAWN_FOR_TEST) {
        respawnStage3ForTest();
        return;
    }
    if (stage === 4 || stage === 5) return;
    stage = 4;
    stage3Game.phase = "stage4";
    stage3Game.active = false;
    activeEyes = [];
    stage4ElapsedSec = 0;
    stage4Frame2Triggered = false;
    stage4DarkenStarted = false;
    stage4DarkenStartSec = 0;
    stage4ExitReady = false;

    stopAllStageSounds();
    setGamePausedState(false);
    forceAudioOn();
    lockAllInputsAndUi();
    ensureStage4SpritesLoaded();
    ensureStage4HelpUsLoaded();
    startStage4Sound(STAGE4_QUIET_VOL);
}

function getStage4FrameIndex() {
    if (stage4Frame2Triggered) return 2;
    if (stage4ElapsedSec >= STAGE4_FRAME1_DELAY_SEC) return 1;
    return 0;
}

function getStage4DarknessAlpha() {
    if (!stage4DarkenStarted) return 0;
    var darkenElapsed = Math.max(0, stage4ElapsedSec - stage4DarkenStartSec);
    return Math.max(0, Math.min(1, darkenElapsed / STAGE4_DARKEN_DURATION_SEC));
}

function updateStage4Game(dt) {
    forceAudioOn();
    stage4ElapsedSec += dt;

    if (!stage4Frame2Triggered) {
        if (stage4ElapsedSec >= STAGE4_FRAME1_DELAY_SEC) {
            var rampFrac = Math.max(0, Math.min(1, (stage4ElapsedSec - STAGE4_FRAME1_DELAY_SEC) / STAGE4_RAMP_DURATION_SEC));
            var vol = STAGE4_QUIET_VOL + (STAGE4_MAX_VOL - STAGE4_QUIET_VOL) * rampFrac;
            setStage4SoundVolume(vol);
        } else {
            setStage4SoundVolume(STAGE4_QUIET_VOL);
        }

        if (stage4ElapsedSec >= STAGE4_FRAME2_DELAY_SEC) {
            stage4Frame2Triggered = true;
            stage4DarkenStarted = true;
            stage4DarkenStartSec = stage4ElapsedSec;
            startStage4HelpUsDuringDarken();
        }
        return;
    }

    if (stage4ElapsedSec >= stage4DarkenStartSec + STAGE4_DARKEN_DURATION_SEC) {
        enterStage5();
    }
}

function hasAnyInputPressedForExit() {
    if (Vars.headless || Core.input == null) return false;
    try {
        if (Core.input.keyJustPressed && Packages.arc.input.KeyCode && Packages.arc.input.KeyCode.all) {
            var allCodes = Packages.arc.input.KeyCode.all;
            for (var i = 0; i < allCodes.length; i++) {
                var code = allCodes[i];
                if (code != null && Core.input.keyJustPressed(code)) return true;
            }
        }
    } catch (e) {}
    try {
        if (Core.input.justTouched && Core.input.justTouched()) return true;
    } catch (e2) {}
    var downNow = isMouseDownSafe();
    var justPressed = downNow && !wasMouseDown;
    wasMouseDown = downNow;
    return justPressed;
}

function updateStage5Game(dt) {
    stage5CursorTimer += dt;
    while (stage5CursorTimer >= STAGE5_CURSOR_BLINK_SEC) {
        stage5CursorTimer -= STAGE5_CURSOR_BLINK_SEC;
        stage5CursorVisible = !stage5CursorVisible;
    }

    if (stage4ExitReady && hasAnyInputPressedForExit()) {
        exitGameFromStage5();
    }
}

function getStage2Progress() {
    if (stage2StartedAtMs <= 0) return 0;
    var elapsedSec = (Date.now() - stage2StartedAtMs) / 1000;
    return Math.max(0, Math.min(1, elapsedSec / STAGE2_DURATION_SEC));
}

function setGamePausedState(paused) {
    try {
        if (Vars.state && (!Vars.net || !Vars.net.client())) {
            var st = paused
                ? Packages.mindustry.core.GameState.State.paused
                : Packages.mindustry.core.GameState.State.playing;
            Vars.state.set(st);
        }
    } catch (e) {}
}

function hideWindowAndLetWorldSimulate(player) {
    if (stage !== 1) return;
    windowHidden = true;
    windowHijacked = false;

    if (!Vars.headless && Core.graphics != null) {
        try { Core.graphics.setTitle("..."); } catch (e) {}
    }

    if (!Vars.headless) {
        try {
            if (Vars.ui && Vars.ui.hudfrag) prevHudShown = Vars.ui.hudfrag.shown;
            if (Core.scene && Core.scene.root) prevSceneVisible = Core.scene.root.visible;
        } catch (e2) {}
        lockAllInputsAndUi();
        try {
            if (Vars.control && Vars.control.input) Vars.control.input.controlledType = null;
            if (player && player.clearCommand) player.clearCommand();
        } catch (e3) {}
    }

    setGamePausedState(false);
}

function hijackWindowAndStopMindustryCode() {
    if (stage !== 1) return;
    windowHijacked = true;
    stopStage1MusicOnly();
    lockAllInputsAndUi();
    setGamePausedState(true);
    enterStage2();
}

function triggerBlackoutSequence(player) {
    if (stage !== 1 || sequenceTriggered) return;
    sequenceTriggered = true;
    activeEyes = [];
    clearStage1AudioLoops();

    try { if (player && player.isAdded()) player.kill(); } catch (e) {}
    try { if (Vars.net && Vars.net.client()) Vars.net.disconnect(); } catch (e2) {}

    hideWindowAndLetWorldSimulate(player);

    Timer.schedule(function() {
        if (stage === 1 && sequenceTriggered && windowHidden && !windowHijacked) {
            hijackWindowAndStopMindustryCode();
        }
    }, WINDOW_TAKEOVER_SEC);
}

function drawFullBlackScreen() {
    if (Vars.headless || Core.camera == null) return;
    Draw.draw(getLayerMax() + 100, function() {
        Draw.color(getColor("black"));
        Draw.alpha(1.0);
        var span = Math.max(Core.camera.width, Core.camera.height) * 12;
        Fill.crect(Core.camera.position.x - span * 0.5, Core.camera.position.y - span * 0.5, span, span);
        Draw.reset();
    });
}

function canMoveStage3To(nx, ny, _r) {
    var rows = stage3Grid.length;
    var cols = (rows > 0 && stage3Grid[0]) ? stage3Grid[0].length : 0;
    if (rows < 1 || cols < 1) return false;

    var feet = getStage3PlayerFeetBoxAt(nx, ny);
    var worldMaxX = cols * STAGE3_TILE_SIZE;
    var worldMaxY = rows * STAGE3_TILE_SIZE;
    if (feet.minX < 0 || feet.maxX > worldMaxX || feet.minY < 0 || feet.maxY > worldMaxY) {
        return false;
    }

    var minTx = Math.floor(feet.minX / STAGE3_TILE_SIZE);
    var maxTx = Math.floor((feet.maxX - 0.0001) / STAGE3_TILE_SIZE);
    var minTy = Math.floor(feet.minY / STAGE3_TILE_SIZE);
    var maxTy = Math.floor((feet.maxY - 0.0001) / STAGE3_TILE_SIZE);

    for (var ty = minTy; ty <= maxTy; ty++) {
        for (var tx = minTx; tx <= maxTx; tx++) {
            if (getMazeTile(tx, ty) === 1) return false;
        }
    }
    return true;
}

function touchesStage3Hazard(px, py, _legRadius) {
    var feet = getStage3PlayerFeetBoxAt(px, py);
    var mineR = STAGE3_MINE_HITBOX_RADIUS;

    var minTx = Math.floor((feet.minX - mineR) / STAGE3_TILE_SIZE);
    var maxTx = Math.floor((feet.maxX + mineR) / STAGE3_TILE_SIZE);
    var minTy = Math.floor((feet.minY - mineR) / STAGE3_TILE_SIZE);
    var maxTy = Math.floor((feet.maxY + mineR) / STAGE3_TILE_SIZE);

    for (var ty = minTy; ty <= maxTy; ty++) {
        for (var tx = minTx; tx <= maxTx; tx++) {
            if (isOutsideGridTile(tx, ty)) continue;
            if (getMazeTile(tx, ty) === 2) {
                var mineCenterX = (tx + 0.5) * STAGE3_TILE_SIZE;
                var mineCenterY = (ty + 0.5) * STAGE3_TILE_SIZE;
                var closestX = Math.max(feet.minX, Math.min(mineCenterX, feet.maxX));
                var closestY = Math.max(feet.minY, Math.min(mineCenterY, feet.maxY));
                var dx = mineCenterX - closestX;
                var dy = mineCenterY - closestY;
                if ((dx * dx + dy * dy) <= (mineR * mineR)) {
                    return true;
                }
            }
        }
    }
    return false;
}

function isKeyDownSafe(name) {
    var kc = getKeyCode(name);
    if (kc == null || Core.input == null) return false;
    try { return Core.input.keyDown(kc); } catch (e) { return false; }
}

function isKeyJustPressedSafe(name) {
    var kc = getKeyCode(name);
    if (kc == null || Core.input == null) return false;
    try {
        if (Core.input.keyJustPressed) return Core.input.keyJustPressed(kc);
    } catch (e) {}
    return false;
}

function isMouseDownSafe() {
    if (Core.input == null) return false;
    var left = getKeyCode("mouseLeft");
    if (left != null) {
        try {
            if (Core.input.keyDown && Core.input.keyDown(left)) return true;
        } catch (e) {}
    }
    try {
        if (Core.input.isTouched && Core.input.isTouched()) return true;
    } catch (e2) {}
    return false;
}

function isMouseClickedSafe() {
    if (Core.input == null) return false;
    var left = getKeyCode("mouseLeft");
    if (left != null) {
        try {
            if (Core.input.keyJustPressed && Core.input.keyJustPressed(left)) return true;
        } catch (e) {}
    }
    try {
        if (Core.input.justTouched && Core.input.justTouched()) return true;
    } catch (e2) {}
    var downNow = isMouseDownSafe();
    var justPressed = downNow && !wasMouseDown;
    wasMouseDown = downNow;
    return justPressed;
}

function isPointerNearStage3Button() {
    if (Core.input == null || Core.graphics == null) return false;
    var screenW = Math.max(1, Core.graphics.getWidth());
    var screenH = Math.max(1, Core.graphics.getHeight());
    var tilePx = STAGE3_TILE_SIZE * STAGE3_CAMERA_ZOOM;

    var btnScreenX = screenW * 0.5 + (stage3Game.buttonX - stage3Game.camX) * STAGE3_CAMERA_ZOOM;
    var btnScreenY = screenH * 0.5 + (stage3Game.buttonY - stage3Game.camY) * STAGE3_CAMERA_ZOOM;

    var mx = 0;
    var my = 0;
    try {
        mx = Core.input.mouseX();
        my = screenH - Core.input.mouseY();
    } catch (e) {
        return false;
    }

    var dx = mx - btnScreenX;
    var dy = my - btnScreenY;
    var hitRadiusPx = Math.max(28, tilePx * 0.85);
    return (dx * dx + dy * dy) <= (hitRadiusPx * hitRadiusPx);
}

function updateStage3Game(dt) {
    if (!stage3Game.active) initStage3Game();
    if (stage !== 3 || stage3Game.phase !== "playing") return;

    if (STAGE3_ALLOW_RESPAWN_FOR_TEST && isKeyJustPressedSafe("r")) {
        respawnStage3ForTest();
        return;
    }

    var prevWalkAnimY = stage3Game.walkAnimY;
    var moveX = 0;
    var moveY = 0;
    if (isKeyDownSafe("d") || isKeyDownSafe("right")) moveX += 1;
    if (isKeyDownSafe("a") || isKeyDownSafe("left")) moveX -= 1;
    if (isKeyDownSafe("s") || isKeyDownSafe("down")) moveY += 1;
    if (isKeyDownSafe("w") || isKeyDownSafe("up")) moveY -= 1;

    var isMoving = (moveX !== 0 || moveY !== 0);
    if (isMoving) {
        if (Math.abs(moveX) >= Math.abs(moveY)) {
            stage3Game.dirX = moveX > 0 ? 0 : 2;
        } else {
            stage3Game.dirX = moveY > 0 ? 1 : 3;
        }

        var len = Math.sqrt(moveX * moveX + moveY * moveY);
        var vx = (moveX / len) * STAGE3_PLAYER_SPEED * dt;
        var vy = (moveY / len) * STAGE3_PLAYER_SPEED * dt;

        var nextX = stage3Game.playerX + vx;
        if (canMoveStage3To(nextX, stage3Game.playerY, STAGE3_PLAYER_LEG_RADIUS)) {
            stage3Game.playerX = nextX;
        }

        var nextY = stage3Game.playerY + vy;
        if (canMoveStage3To(stage3Game.playerX, nextY, STAGE3_PLAYER_LEG_RADIUS)) {
            stage3Game.playerY = nextY;
        }

        if (stage3Game.walkAnimY < 1 || stage3Game.walkAnimY > 4) stage3Game.walkAnimY = 1;
        stage3Game.walkTimer += dt;
        while (stage3Game.walkTimer >= STAGE3_WALK_FRAME_SEC) {
            stage3Game.walkTimer -= STAGE3_WALK_FRAME_SEC;
            stage3Game.walkAnimY = (stage3Game.walkAnimY % 4) + 1;
        }
    } else {
        stage3Game.walkAnimY = 0;
        stage3Game.walkTimer = 0;
    }

    if (stage3Game.walkAnimY !== prevWalkAnimY && (stage3Game.walkAnimY === 0 || stage3Game.walkAnimY === 2)) {
        playFootstepSound();
    }

    var bdx = stage3Game.buttonX - stage3Game.playerX;
    var bdy = stage3Game.buttonY - stage3Game.playerY;
    var bDist = Math.sqrt(bdx * bdx + bdy * bdy);
    var buttonRangePx = STAGE3_BUTTON_RANGE_TILES * STAGE3_TILE_SIZE;
    if (bDist <= buttonRangePx) {
        var clickedButton = isMouseClickedSafe() && isPointerNearStage3Button();
        var pressedInteract = isKeyJustPressedSafe("e") || isKeyJustPressedSafe("f");
        if (clickedButton || pressedInteract) {
            stage3Game.buttonPressCount += 1;
            stage3Game.spiritSpeed += STAGE3_SPIRIT_BUTTON_BOOST_SPEED;
        }
    } else {
        isMouseClickedSafe();
    }

    stage3Game.spiritAccelTimer += dt;
    while (stage3Game.spiritAccelTimer >= STAGE3_SPIRIT_ACCEL_INTERVAL_SEC) {
        stage3Game.spiritAccelTimer -= STAGE3_SPIRIT_ACCEL_INTERVAL_SEC;
        stage3Game.spiritSpeed += STAGE3_SPIRIT_ACCEL_STEP;
    }

    stage3Game.spiritAnimTimer += dt;
    while (stage3Game.spiritAnimTimer >= STAGE3_SPIRIT_FRAME_SEC) {
        stage3Game.spiritAnimTimer -= STAGE3_SPIRIT_FRAME_SEC;
        stage3Game.spiritAnimX = (stage3Game.spiritAnimX + 1) % 3;
    }

    var legBox = getStage3PlayerLegsHitbox();
    var sdx = legBox.x - stage3Game.spiritX;
    var sdy = legBox.y - stage3Game.spiritY;
    var sDist = Math.sqrt(sdx * sdx + sdy * sdy);
    if (sDist > 0.001) {
        var step = stage3Game.spiritSpeed * dt;
        stage3Game.spiritX += (sdx / sDist) * step;
        stage3Game.spiritY += (sdy / sDist) * step;
    }

    var redRangePx = STAGE3_RED_TILES * STAGE3_TILE_SIZE;
    var audioRangePx = STAGE3_AUDIO_RANGE_TILES * STAGE3_TILE_SIZE;
    var eyeRangePx = STAGE3_EYE_TILES * STAGE3_TILE_SIZE;
    var redIntensity = sDist < redRangePx ? Math.max(0, 1 - (sDist / redRangePx)) : 0;
    var audioIntensity = sDist < audioRangePx ? Math.max(0, 1 - (sDist / audioRangePx)) : 0;
    var eyeIntensity = sDist < eyeRangePx ? Math.max(0, 1 - (sDist / eyeRangePx)) : 0;

    updateStage3ProximitySound(audioIntensity);
    updateAndPruneEyes(dt, sDist < eyeRangePx, eyeIntensity);

    stage3Game.camX = stage3Game.playerX;
    stage3Game.camY = stage3Game.playerY;

    var spiritHitRadius = getStage3SpiritHitboxRadius();
    if (touchesStage3Hazard(stage3Game.playerX, stage3Game.playerY, legBox.r) || sDist <= spiritHitRadius + legBox.r) {
        enterStage4();
    }
}

function drawStage3Game() {
    if (Vars.headless || Core.camera == null) return;
    if (!stage3Game.active) initStage3Game();
    ensureStage3SpritesLoaded();

    var legBox = getStage3PlayerLegsHitbox();
    var sdx = legBox.x - stage3Game.spiritX;
    var sdy = legBox.y - stage3Game.spiritY;
    var sDist = Math.sqrt(sdx * sdx + sdy * sdy);
    var redRangePx = STAGE3_RED_TILES * STAGE3_TILE_SIZE;
    var eyeRangePx = STAGE3_EYE_TILES * STAGE3_TILE_SIZE;

    var redIntensity = sDist < redRangePx ? Math.max(0, 1 - (sDist / redRangePx)) : 0;
    var eyeIntensity = sDist < eyeRangePx ? Math.max(0, 1 - (sDist / eyeRangePx)) : 0;

    if (redIntensity > 0 && Vars.renderer != null) {
        Vars.renderer.shake(redIntensity * 12, redIntensity * 12);
    }

    Draw.draw(getLayerMax() + 110, function() {
        var screenW = Math.max(1, Core.graphics.getWidth());
        var screenH = Math.max(1, Core.graphics.getHeight());
        var camX = Core.camera.position.x;
        var camY = Core.camera.position.y;
        var camW = Core.camera.width;
        var camH = Core.camera.height;
        var worldPerPixel = camW / screenW;

        function screenToWorldX(sx) { return camX + (sx - screenW * 0.5) * worldPerPixel; }
        function screenToWorldY(sy) { return camY + (screenH * 0.5 - sy) * worldPerPixel; }
        function pxToWorld(px) { return px * worldPerPixel; }
        function drawScreenRect(sx, sy, wPx, hPx) {
            Fill.crect(screenToWorldX(sx), screenToWorldY(sy + hPx), pxToWorld(wPx), pxToWorld(hPx));
        }
        function drawScreenSprite(region, centerSx, centerSy, wPx, hPx) {
            Draw.rect(region, screenToWorldX(centerSx), screenToWorldY(centerSy), pxToWorld(wPx), pxToWorld(hPx), 0);
        }

        Draw.color(colorFromHex("545454"));
        Draw.alpha(1.0);
        var span = Math.max(camW, camH) * 14;
        Fill.crect(camX - span * 0.5, camY - span * 0.5, span, span);

        var viewCenterScreenX = screenW * 0.5;
        var viewCenterScreenY = screenH * 0.5;
        var shakePxX = redIntensity > 0 ? (Math.random() * 2 - 1) * redIntensity * 8 : 0;
        var shakePxY = redIntensity > 0 ? (Math.random() * 2 - 1) * redIntensity * 8 : 0;
        var tilePx = STAGE3_TILE_SIZE * STAGE3_CAMERA_ZOOM;

        function mazeToScreenX(mx) { return viewCenterScreenX + (mx - stage3Game.camX) * STAGE3_CAMERA_ZOOM + shakePxX; }
        function mazeToScreenY(my) { return viewCenterScreenY + (my - stage3Game.camY) * STAGE3_CAMERA_ZOOM + shakePxY; }

        var minCol = Math.max(0, Math.floor((stage3Game.camX - (screenW * 0.55) / STAGE3_CAMERA_ZOOM) / STAGE3_TILE_SIZE));
        var maxCol = Math.min(stage3Grid[0].length - 1, Math.ceil((stage3Game.camX + (screenW * 0.55) / STAGE3_CAMERA_ZOOM) / STAGE3_TILE_SIZE));

        for (var row = 0; row < stage3Grid.length; row++) {
            for (var col = minCol; col <= maxCol; col++) {
                var tile = stage3Grid[row][col];
                var sx = mazeToScreenX(col * STAGE3_TILE_SIZE);
                var sy = mazeToScreenY(row * STAGE3_TILE_SIZE);

                if (tile === 0) {
                    if (floorTileData && floorTileData.region) {
                        Draw.color(getColor("white"));
                        Draw.alpha(1.0);
                        drawScreenSprite(floorTileData.region, sx + tilePx * 0.5, sy + tilePx * 0.5, tilePx, tilePx);
                    } else {
                        Draw.color(colorFromHex("686868"));
                        Draw.alpha(1.0);
                        drawScreenRect(sx, sy, tilePx, tilePx);
                    }
                } else if (tile === 1) {
                    if (wallTileData && wallTileData.region) {
                        Draw.color(getColor("white"));
                        Draw.alpha(1.0);
                        drawScreenSprite(wallTileData.region, sx + tilePx * 0.5, sy + tilePx * 0.5, tilePx, tilePx);
                    } else {
                        Draw.color(colorFromHex("262626"));
                        Draw.alpha(1.0);
                        drawScreenRect(sx, sy, tilePx, tilePx);
                    }
                } else if (tile === 2) {
                    if (floorTileData && floorTileData.region) {
                        Draw.color(getColor("white"));
                        Draw.alpha(1.0);
                        drawScreenSprite(floorTileData.region, sx + tilePx * 0.5, sy + tilePx * 0.5, tilePx, tilePx);
                    } else {
                        Draw.color(colorFromHex("686868"));
                        Draw.alpha(1.0);
                        drawScreenRect(sx, sy, tilePx, tilePx);
                    }

                    if (hazardTileData && hazardTileData.region) {
                        Draw.color(getColor("white"));
                        Draw.alpha(0.95);
                        drawScreenSprite(hazardTileData.region, sx + tilePx * 0.5, sy + tilePx * 0.5, tilePx, tilePx);
                    } else {
                        var pad = 2 * STAGE3_CAMERA_ZOOM;
                        Draw.color(colorFromHex("d61818"));
                        Draw.alpha(0.95);
                        drawScreenRect(sx + pad, sy + pad, Math.max(1, tilePx - pad * 2), Math.max(1, tilePx - pad * 2));
                    }
                } else if (tile === 3) {
                    if (floorTileData && floorTileData.region) {
                        Draw.color(getColor("white"));
                        Draw.alpha(1.0);
                        drawScreenSprite(floorTileData.region, sx + tilePx * 0.5, sy + tilePx * 0.5, tilePx, tilePx);
                    } else {
                        Draw.color(colorFromHex("686868"));
                        Draw.alpha(1.0);
                        drawScreenRect(sx, sy, tilePx, tilePx);
                    }

                    var cx = sx + tilePx * 0.5;
                    var cy = sy + tilePx * 0.5;
                    var pulsed = (stage3Game.buttonPressCount % 2) === 1;
                    if (buttonTileData && buttonTileData.region) {
                        Draw.color(pulsed ? colorFromHex("ff7777") : getColor("white"));
                        Draw.alpha(1.0);
                        drawScreenSprite(buttonTileData.region, cx, cy, tilePx, tilePx);
                    } else {
                        Draw.color(colorFromHex("222222"));
                        Draw.alpha(1.0);
                        Fill.circle(screenToWorldX(cx), screenToWorldY(cy), pxToWorld(12 * STAGE3_CAMERA_ZOOM));
                        Draw.color(pulsed ? colorFromHex("ff5555") : colorFromHex("e02424"));
                        Draw.alpha(1.0);
                        Fill.circle(screenToWorldX(cx), screenToWorldY(cy), pxToWorld(8 * STAGE3_CAMERA_ZOOM));
                    }
                }
            }
        }

        // Massive 1:1 Forsaken Spirit sprite (512x512 native aspect ratio, towering past screen)
        var spSx = mazeToScreenX(stage3Game.spiritX);
        var spSy = mazeToScreenY(stage3Game.spiritY);
        var spiritSizePx = getStage3SpiritSizePx();
        var spiritReg = fsSpiritRegions[stage3Game.spiritAnimX];
        if (spiritReg != null) {
            Draw.color(getColor("white"));
            Draw.alpha(1.0);
            drawScreenSprite(spiritReg, spSx, spSy, spiritSizePx, spiritSizePx);
        } else {
            Draw.color(colorFromHex("4a0404"));
            Draw.alpha(0.95);
            Fill.circle(screenToWorldX(spSx), screenToWorldY(spSy), pxToWorld(spiritSizePx * 0.5));
        }

        // Player sprite (2 tiles tall, 1 tile wide visual; feet-band collision hitbox)
        var plSx = mazeToScreenX(stage3Game.playerX);
        var plSy = mazeToScreenY(stage3Game.playerY);
        var playerWidthPx = STAGE3_TILE_SIZE * STAGE3_CAMERA_ZOOM;
        var playerHeightPx = STAGE3_TILE_SIZE * 2 * STAGE3_CAMERA_ZOOM;
        var playerDrawSy = plSy - STAGE3_TILE_SIZE * 0.45 * STAGE3_CAMERA_ZOOM;
        var playerKey = stage3Game.dirX + "-" + stage3Game.walkAnimY;
        var playerReg = fsPlayerRegions[playerKey] || fsPlayerRegions[stage3Game.dirX + "-0"];
        if (playerReg != null) {
            Draw.color(getColor("white"));
            Draw.alpha(1.0);
            drawScreenSprite(playerReg, plSx, playerDrawSy, playerWidthPx, playerHeightPx);
        } else {
            Draw.color(colorFromHex("f2f2f2"));
            Draw.alpha(1.0);
            Fill.circle(screenToWorldX(plSx), screenToWorldY(plSy), pxToWorld(STAGE3_PLAYER_LEG_RADIUS * STAGE3_CAMERA_ZOOM));
        }

        // Vignette sprite or fallback ring vignette
        if (vignetteData && vignetteData.region) {
            Draw.color(getColor("white"));
            Draw.alpha(1.0);
            drawScreenSprite(vignetteData.region, viewCenterScreenX, viewCenterScreenY, screenW, screenH);
        } else {
            var minDim = Math.min(screenW, screenH);
            var maxDim = Math.max(screenW, screenH);
            var innerClearR = minDim * 0.16;
            var rings = 14;
            for (var rIdx = 0; rIdx < rings; rIdx++) {
                var t0 = rIdx / rings;
                var t1 = (rIdx + 1) / rings;
                var bandAlpha = Math.min(0.95, t0 * t0 * 0.92);
                var ringRadius = innerClearR + t1 * (maxDim * 0.65);
                var edgeThickness = (maxDim * 0.65) / rings + 4;

                Draw.color(getColor("black"));
                Draw.alpha(bandAlpha);

                var topY = Math.max(0, viewCenterScreenY - ringRadius);
                var botY = Math.min(screenH, viewCenterScreenY + ringRadius);
                var leftX = Math.max(0, viewCenterScreenX - ringRadius);
                var rightX = Math.min(screenW, viewCenterScreenX + ringRadius);

                if (topY > 0) drawScreenRect(0, topY - edgeThickness, screenW, edgeThickness);
                if (botY < screenH) drawScreenRect(0, botY, screenW, screenH - botY + 2);
                if (leftX > 0) drawScreenRect(0, 0, edgeThickness, screenH);
                if (rightX < screenW) drawScreenRect(rightX, 0, screenW - rightX + 2, screenH);
            }
        }

        if (redIntensity > 0) {
            Draw.color(getColor("red"));
            Draw.alpha(redIntensity * 0.7);
            Fill.crect(camX - span * 0.5, camY - span * 0.5, span, span);
        }

        drawActiveEyes(camX, camY, camW, camH, worldPerPixel, eyeIntensity);

        // Full yellow bar with player & spirit markers
        var barW = Math.min(screenW * 0.64, 680);
        var barH = 10;
        var barX = (screenW - barW) * 0.5;
        var barY = 24;
        var minTrackX = 0.5 * STAGE3_TILE_SIZE;
        var maxTrackX = Math.max(minTrackX + 1, (stage3Grid[0].length - 0.5) * STAGE3_TILE_SIZE);

        var pFrac = Math.max(0, Math.min(1, (stage3Game.playerX - minTrackX) / (maxTrackX - minTrackX)));
        var sFrac = Math.max(0, Math.min(1, (stage3Game.spiritX - minTrackX) / (maxTrackX - minTrackX)));

        Draw.color(colorFromHex("181818"));
        Draw.alpha(0.95);
        drawScreenRect(barX - 2, barY - 2, barW + 4, barH + 4);

        Draw.color(colorFromHex("ffd426"));
        Draw.alpha(0.95);
        drawScreenRect(barX, barY, barW, barH);

        var markerSizePx = 28;
        var barCenterY = barY + barH * 0.5;
        var pBarSx = barX + barW * pFrac;
        var sBarSx = barX + barW * sFrac;

        if (spiritBarData && spiritBarData.region) {
            Draw.color(getColor("white"));
            Draw.alpha(1.0);
            drawScreenSprite(spiritBarData.region, sBarSx, barCenterY, markerSizePx, markerSizePx);
        } else {
            Draw.color(colorFromHex("d61818"));
            Draw.alpha(1.0);
            Fill.circle(screenToWorldX(sBarSx), screenToWorldY(barCenterY), pxToWorld(9));
        }

        if (playerBarData && playerBarData.region) {
            Draw.color(getColor("white"));
            Draw.alpha(1.0);
            drawScreenSprite(playerBarData.region, pBarSx, barCenterY, markerSizePx, markerSizePx);
        } else {
            Draw.color(getColor("white"));
            Draw.alpha(1.0);
            Fill.circle(screenToWorldX(pBarSx), screenToWorldY(barCenterY), pxToWorld(8));
        }

        Draw.reset();
    });
}

function drawStage4Screen() {
    if (Vars.headless || Core.camera == null) return;
    ensureStage4SpritesLoaded();

    Draw.draw(getLayerMax() + 120, function() {
        var screenW = Math.max(1, Core.graphics.getWidth());
        var screenH = Math.max(1, Core.graphics.getHeight());
        var camX = Core.camera.position.x;
        var camY = Core.camera.position.y;
        var camW = Core.camera.width;
        var camH = Core.camera.height;
        var worldPerPixel = camW / screenW;

        function screenToWorldX(sx) { return camX + (sx - screenW * 0.5) * worldPerPixel; }
        function screenToWorldY(sy) { return camY + (screenH * 0.5 - sy) * worldPerPixel; }
        function pxToWorld(px) { return px * worldPerPixel; }
        function drawScreenRect(sx, sy, wPx, hPx) {
            Fill.crect(screenToWorldX(sx), screenToWorldY(sy + hPx), pxToWorld(wPx), pxToWorld(hPx));
        }

        var span = Math.max(camW, camH) * 14;
        Draw.color(getColor("black"));
        Draw.alpha(1.0);
        Fill.crect(camX - span * 0.5, camY - span * 0.5, span, span);

        var frameIdx = getStage4FrameIndex();
        var reg = fsSleepParalysisRegions[frameIdx];
        if (reg != null) {
            Draw.color(getColor("white"));
            Draw.alpha(1.0);
            Draw.rect(reg, camX, camY, camW, camH, 0);
        }

        var darkness = getStage4DarknessAlpha();
        if (darkness > 0) {
            Draw.color(getColor("black"));
            Draw.alpha(darkness);
            drawScreenRect(0, 0, screenW, screenH);
        }

        Draw.reset();
    });
}

function drawStage5Screen() {
    if (Vars.headless || Core.camera == null) return;

    Draw.draw(getLayerMax() + 130, function() {
        var screenW = Math.max(1, Core.graphics.getWidth());
        var screenH = Math.max(1, Core.graphics.getHeight());
        var camX = Core.camera.position.x;
        var camY = Core.camera.position.y;
        var camW = Core.camera.width;
        var camH = Core.camera.height;
        var worldPerPixel = camW / screenW;

        function screenToWorldX(sx) { return camX + (sx - screenW * 0.5) * worldPerPixel; }
        function screenToWorldY(sy) { return camY + (screenH * 0.5 - sy) * worldPerPixel; }
        function pxToWorld(px) { return px * worldPerPixel; }
        function drawScreenRect(sx, sy, wPx, hPx) {
            Fill.crect(screenToWorldX(sx), screenToWorldY(sy + hPx), pxToWorld(wPx), pxToWorld(hPx));
        }

        var span = Math.max(camW, camH) * 14;
        Draw.color(getColor("black"));
        Draw.alpha(1.0);
        Fill.crect(camX - span * 0.5, camY - span * 0.5, span, span);

        if (stage5CursorVisible) {
            var cursorW = 12;
            var cursorH = 2;
            var cursorX = 28;
            var cursorY = 46;
            Draw.color(getColor("white"));
            Draw.alpha(1.0);
            drawScreenRect(cursorX, cursorY, cursorW, cursorH);
        }

        Draw.reset();
    });
}

function getEventType(name) {
    try {
        if (typeof EventType !== "undefined" && EventType[name] != null) return EventType[name];
    } catch (e) {}
    try {
        return Packages.mindustry.game.EventType[name];
    } catch (e2) {}
    return null;
}

function getTrigger(name) {
    try {
        if (typeof Trigger !== "undefined" && Trigger[name] != null) return Trigger[name];
    } catch (e) {}
    try {
        return Packages.mindustry.game.EventType.Trigger[name];
    } catch (e2) {}
    return null;
}

var evClientLoad = getEventType("ClientLoadEvent");
if (evClientLoad != null) {
    Events.on(evClientLoad, function() {
        try {
            if (!Vars.headless && Core.app != null && originalWindowTitle == null) {
                originalWindowTitle = Core.app.getName ? Core.app.getName() : "Mindustry";
            }
            applyForsakenSpiritBootLore();
            ensureAmbientLoaded();
            ensureStage3AmbientLoaded();
            ensureStage4SoundLoaded();
            ensureStage4HelpUsLoaded();
            ensureSpawnSoundLoaded();
            ensureFootstepSoundLoaded();
            ensureEyeSpriteLoaded();
            ensureStage3SpritesLoaded();
            ensureStage4SpritesLoaded();
        } catch (e) {}
    });
}

applyForsakenSpiritBootLore();

var evWorldLoad = getEventType("WorldLoadEvent");
if (evWorldLoad != null) {
    Events.on(evWorldLoad, function() {
        try { resetSpiritState(); } catch (e) {}
    });
}

var evUnitCreate = getEventType("UnitCreateEvent");
if (evUnitCreate != null) {
    Events.on(evUnitCreate, function(event) {
        try {
            if (stage !== 1 || sequenceTriggered || windowHidden || windowHijacked) return;
            var u = event ? event.unit : null;
            var player = (!Vars.headless && Vars.player && Vars.player.unit) ? Vars.player.unit() : null;
            if (isTargetUnit(u, player)) {
                playGlobalSpawnSoundForUnit(u);
            }
        } catch (e) {}
    });
}

var trigDraw = getTrigger("draw");
if (trigDraw != null) {
    Events.run(trigDraw, function() {
        try {
            if (Vars.headless || Core.camera == null) return;

            if (stage === 5) {
                lockAllInputsAndUi();
                drawStage5Screen();
                return;
            }

            if (stage === 4) {
                lockAllInputsAndUi();
                drawStage4Screen();
                return;
            }

            if (stage === 3) {
                lockAllInputsAndUi();
                drawStage3Game();
                return;
            }

            if (stage === 2) {
                var p = getStage2Progress();
                var region = ensureEyeSpriteLoaded();

                Draw.draw(getLayerMax() + 105, function() {
                    Draw.color(getColor("black"));
                    Draw.alpha(1.0);
                    var span = Math.max(Core.camera.width, Core.camera.height) * 12;
                    Fill.crect(Core.camera.position.x - span * 0.5, Core.camera.position.y - span * 0.5, span, span);

                    if (region != null) {
                        var camX = Core.camera.position.x;
                        var camY = Core.camera.position.y;
                        var camW = Core.camera.width;
                        var screenW = Math.max(1, Core.graphics.getWidth());
                        var screenH = Math.max(1, Core.graphics.getHeight());
                        var worldPerPixel = camW / screenW;
                        var targetEyePx = Math.min(screenW, screenH) * STAGE2_EYE_WINDOW_RATIO;
                        var eyeWorldSize = targetEyePx * worldPerPixel;
                        var shakePx = p * p * 36;
                        var shakeWorld = shakePx * worldPerPixel;
                        var dx = (Math.random() * 2 - 1) * shakeWorld;
                        var dy = (Math.random() * 2 - 1) * shakeWorld;

                        Draw.color(getColor("white"));
                        Draw.alpha(p);
                        Draw.rect(region, camX + dx, camY + dy, eyeWorldSize, eyeWorldSize, 0);
                    }
                    Draw.reset();
                });
                return;
            }

            if (windowHidden || windowHijacked) {
                if (windowHijacked) lockAllInputsAndUi();
                drawFullBlackScreen();
                return;
            }

            if (!Vars.ui || !Vars.ui.hudfrag.shown || Vars.state.isPaused()) return;
            if (!Vars.player) return;

            var player = Vars.player.unit();
            var redRange = RED_BLOCKS * Vars.tilesize;
            var eyeRange = EYE_BLOCKS * Vars.tilesize;
            var maxRedIntensity = 0;
            var maxEyeIntensity = 0;

            if (player != null) {
                Groups.unit.each(function(u) {
                    if (isTargetUnit(u, player)) {
                        var dst = u.dst(player);
                        if (dst < redRange) {
                            var rInt = 1 - (dst / redRange);
                            if (rInt > maxRedIntensity) maxRedIntensity = rInt;
                        }
                        if (dst < eyeRange) {
                            var eInt = 1 - (dst / eyeRange);
                            if (eInt > maxEyeIntensity) maxEyeIntensity = eInt;
                        }
                    }
                });
            }

            if (maxRedIntensity > 0) {
                Draw.draw(getLayerMax(), function() {
                    Draw.color(getColor("red"));
                    Draw.alpha(maxRedIntensity * 0.7);
                    Fill.crect(
                        Core.camera.position.x - (Core.camera.width * 0.7),
                        Core.camera.position.y - (Core.camera.height * 0.7),
                        Core.camera.width * 1.4,
                        Core.camera.height * 1.4
                    );
                });
                Draw.reset();
                if (Vars.renderer != null) Vars.renderer.shake(maxRedIntensity * 12, maxRedIntensity * 12);
            }

            if (activeEyes.length > 0) {
                var cX = Core.camera.position.x;
                var cY = Core.camera.position.y;
                var cW = Core.camera.width;
                var cH = Core.camera.height;
                var sW = Math.max(1, Core.graphics.getWidth());
                var wpp = cW / sW;

                Draw.draw(getLayerMax() + 1, function() {
                    drawActiveEyes(cX, cY, cW, cH, wpp, maxEyeIntensity);
                    Draw.reset();
                });
            }
        } catch (e) {}
    });
}

var trigUpdate = getTrigger("update");
if (trigUpdate != null) {
    Events.run(trigUpdate, function() {
        try {
            if (Vars.headless) return;
            var dt = getDeltaSeconds();

            if (stage === 5) {
                lockAllInputsAndUi();
                updateStage5Game(dt);
                return;
            }

            if (stage === 4) {
                lockAllInputsAndUi();
                updateStage4Game(dt);
                return;
            }

            if (stage === 3) {
                lockAllInputsAndUi();
                updateStage3Game(dt);
                return;
            }

            if (stage === 2) {
                forceAudioOn();
                updateAndPruneEyes(dt, false, 0);
                if (getStage2Progress() >= 1.0) enterStage3();
                return;
            }

            if (windowHijacked) {
                lockAllInputsAndUi();
                updateAndPruneEyes(dt, false, 0);
                return;
            }

            if (sequenceTriggered || windowHidden) {
                clearStage1AudioLoops();
                updateAndPruneEyes(dt, false, 0);
                return;
            }

            if (!Vars.player || Vars.state.isPaused()) {
                clearStage1AudioLoops();
                updateAndPruneEyes(dt, false, 0);
                return;
            }

            var player = Vars.player.unit();
            var redRange = RED_BLOCKS * Vars.tilesize;
            var eyeRange = EYE_BLOCKS * Vars.tilesize;
            var triggerRange = TRIGGER_BLOCKS * Vars.tilesize;
            var foundSpirit = false;
            var closestDst = Infinity;

            Groups.unit.each(function(u) {
                if (isTargetUnit(u, player)) {
                    playGlobalSpawnSoundForUnit(u);
                    if (player == null) return;

                    foundSpirit = true;
                    var dst = u.dst(player);
                    if (dst < closestDst) closestDst = dst;

                    if (dst < triggerRange && !sequenceTriggered) {
                        triggerBlackoutSequence(player);
                    }
                }
            });

            var canSpawnEyes = (player != null && foundSpirit && closestDst < eyeRange && !sequenceTriggered);
            var eyeIntensity = canSpawnEyes ? Math.max(0, 1 - (closestDst / eyeRange)) : 0;
            updateAndPruneEyes(dt, canSpawnEyes, eyeIntensity);

            if (player != null && foundSpirit && closestDst < redRange && !sequenceTriggered) {
                var vol = 1 - (closestDst / redRange);
                var snd = ensureAmbientLoaded();
                if (snd && Core.audio != null) {
                    if (ambientSoundId == -1) {
                        ambientSoundId = playSoundSafe(snd, vol * 1.5, 1.0, 0);
                        try {
                            if (ambientSoundId != -1 && Core.audio.setLooping) {
                                Core.audio.setLooping(ambientSoundId, true);
                            }
                        } catch (eL) {}
                    }
                    if (ambientSoundId != -1) {
                        try {
                            if (Core.audio.setVolume) Core.audio.setVolume(ambientSoundId, vol * 1.5);
                            if (Core.audio.setPitch) Core.audio.setPitch(ambientSoundId, 1.0);
                        } catch (eV) {}
                    }
                }
            } else {
                clearStage1AudioLoops();
            }
        } catch (e) {}
    });
}
