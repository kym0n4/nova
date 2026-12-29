package team.lineteam.hova;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import net.fabricmc.loader.api.FabricLoader;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

public final class HovaConfig {
    private static final Gson GSON = new GsonBuilder().setPrettyPrinting().create();
    private static final Path FILE = FabricLoader.getInstance().getConfigDir().resolve("hova-visuals.json");
    private static long lastModified = -1L;
    private static long lastSize = -1L;
    public static boolean visualsEnabled = true;
    public static int openMenuKey = 344; // Right Shift default
    public static int fpsStyle = 1;
    public static boolean fpsShowLabel = true;
    public static boolean fpsShowIcon = true;
    public static boolean standaloneFpsEnabled = true;
    public static int standaloneFpsX = -1, standaloneFpsY = -1;
    public static float standaloneFpsScale = 1.0f;
    public static int timeToggleKey = 298; // F7 default
    public static boolean timeOverrideEnabled = false;
    public static boolean localNight = false;
    public static boolean showTimeWidget = true;
    public static boolean animateInventory = true;
    public static boolean animateContainers = true;
    public static boolean animateClickGui = true;
    public static boolean fpsBoost = false;
    public static int statusCardPosition = 0; // 0 top-left, 1 bottom-left, 2 bottom-right, 3 bottom-center
    public static int nearbyCardPosition = 1;
    public static int targetCardPosition = 3;
    public static int armorCardPosition = 2;
    public static int cardPreset = 0;
    public static int cardBackgroundColor = 0xFF050907;
    public static int cardBorderColor = 0xFF20F05A;
    public static int cardTextColor = 0xFFEAF5EC;
    public static int cardAccentColor = 0xFF65F58A;
    public static int cardBackgroundAlpha = 240;
    public static int cardBorderWidth = 2;
    public static int cardCornerRadius = 7;
    public static boolean cardGlow = true;
    public static int statusCardX=-1,statusCardY=-1,nearbyCardX=-1,nearbyCardY=-1,targetCardX=-1,targetCardY=-1,armorCardX=-1,armorCardY=-1;
    public static float statusCardScale=1.0f,nearbyCardScale=1.0f,targetCardScale=1.0f,armorCardScale=1.0f,cpsCardScale=1.0f,keysCardScale=1.0f;
    public static int cpsCardX=-1,cpsCardY=-1,keysCardX=-1,keysCardY=-1,effectCardX=-1,effectCardY=-1,extrasCardX=-1,extrasCardY=-1,armorBarsCardX=-1,armorBarsCardY=-1,itemDurabilityCardX=-1,itemDurabilityCardY=-1;
    public static int hudFont=0;
    public static int hudEditorResolution=1920;
    private HovaConfig() {}

    public static void load() {
        if (!Files.exists(FILE)) return;
        try { lastModified = Files.getLastModifiedTime(FILE).toMillis();
            lastSize = Files.size(FILE); } catch (IOException ignored) {}
        try (var reader = Files.newBufferedReader(FILE)) {
            JsonObject json = JsonParser.parseReader(reader).getAsJsonObject();
            visualsEnabled = getBoolean(json, "visualsEnabled", true);
            openMenuKey = json.has("openMenuKey") ? (json.get("openMenuKey").getAsInt() == 295 ? 344 : json.get("openMenuKey").getAsInt()) : 344;
            fpsStyle = json.has("fpsStyle") ? Math.max(0, Math.min(3, json.get("fpsStyle").getAsInt())) : 1;
            fpsShowLabel = getBoolean(json, "fpsShowLabel", true);
            fpsShowIcon = getBoolean(json, "fpsShowIcon", true);
            standaloneFpsEnabled = getBoolean(json, "standaloneFpsEnabled", true);
            standaloneFpsX = getPos(json, "standaloneFpsX");
            standaloneFpsY = getPos(json, "standaloneFpsY");
            standaloneFpsScale = json.has("standaloneFpsScale") ? Math.max(0.5f, Math.min(2.0f, json.get("standaloneFpsScale").getAsFloat())) : 1.0f;
            timeToggleKey = json.has("timeToggleKey") ? json.get("timeToggleKey").getAsInt() : 298;
            timeOverrideEnabled = getBoolean(json, "timeOverrideEnabled", false);
            localNight = getBoolean(json, "localNight", false);
            showTimeWidget = getBoolean(json, "showTimeWidget", true);
            animateInventory = getBoolean(json, "animateInventory", true);
            animateContainers = getBoolean(json, "animateContainers", true);
            animateClickGui = getBoolean(json, "animateClickGui", true);
            fpsBoost = getBoolean(json, "fpsBoost", false);
            cardPreset = Math.max(0, Math.min(5, json.has("cardPreset") ? json.get("cardPreset").getAsInt() : 0));
            cardBackgroundColor = json.has("cardBackgroundColor") ? json.get("cardBackgroundColor").getAsInt() : 0xFF050907;
            cardBorderColor = json.has("cardBorderColor") ? json.get("cardBorderColor").getAsInt() : 0xFF20F05A;
            cardTextColor = json.has("cardTextColor") ? json.get("cardTextColor").getAsInt() : 0xFFEAF5EC;
            cardAccentColor = json.has("cardAccentColor") ? json.get("cardAccentColor").getAsInt() : 0xFF65F58A;
            cardBackgroundAlpha = json.has("cardBackgroundAlpha") ? Math.max(0, Math.min(255, json.get("cardBackgroundAlpha").getAsInt())) : 240;
            cardBorderWidth = json.has("cardBorderWidth") ? Math.max(1, Math.min(5, json.get("cardBorderWidth").getAsInt())) : 2;
            cardCornerRadius = json.has("cardCornerRadius") ? Math.max(0, Math.min(14, json.get("cardCornerRadius").getAsInt())) : 7;
            cardGlow = getBoolean(json, "cardGlow", true);
            statusCardPosition = getPosition(json, "statusCardPosition", 0);
            nearbyCardPosition = getPosition(json, "nearbyCardPosition", 1);
            targetCardPosition = getPosition(json, "targetCardPosition", 3);
            armorCardPosition = getPosition(json, "armorCardPosition", 2);
            statusCardX=json.has("statusCardX")?json.get("statusCardX").getAsInt():-1; statusCardY=json.has("statusCardY")?json.get("statusCardY").getAsInt():-1;
            nearbyCardX=json.has("nearbyCardX")?json.get("nearbyCardX").getAsInt():-1; nearbyCardY=json.has("nearbyCardY")?json.get("nearbyCardY").getAsInt():-1;
            targetCardX=json.has("targetCardX")?json.get("targetCardX").getAsInt():-1; targetCardY=json.has("targetCardY")?json.get("targetCardY").getAsInt():-1;
            armorCardX=json.has("armorCardX")?json.get("armorCardX").getAsInt():-1; armorCardY=json.has("armorCardY")?json.get("armorCardY").getAsInt():-1;
            statusCardScale=getScale(json,"statusCardScale"); nearbyCardScale=getScale(json,"nearbyCardScale"); targetCardScale=getScale(json,"targetCardScale"); armorCardScale=getScale(json,"armorCardScale");
            cpsCardScale=getScale(json,"cpsCardScale"); keysCardScale=getScale(json,"keysCardScale");
            cpsCardX=json.has("cpsCardX")?json.get("cpsCardX").getAsInt():-1; cpsCardY=json.has("cpsCardY")?json.get("cpsCardY").getAsInt():-1;
            keysCardX=json.has("keysCardX")?json.get("keysCardX").getAsInt():-1; keysCardY=json.has("keysCardY")?json.get("keysCardY").getAsInt():-1;
            effectCardX=getPos(json,"effectCardX");effectCardY=getPos(json,"effectCardY");extrasCardX=getPos(json,"extrasCardX");extrasCardY=getPos(json,"extrasCardY");armorBarsCardX=getPos(json,"armorBarsCardX");armorBarsCardY=getPos(json,"armorBarsCardY");itemDurabilityCardX=getPos(json,"itemDurabilityCardX");itemDurabilityCardY=getPos(json,"itemDurabilityCardY");
            hudFont=json.has("hudFont")?Math.max(0,Math.min(1,json.get("hudFont").getAsInt())):0;
            hudEditorResolution=json.has("hudEditorResolution")?json.get("hudEditorResolution").getAsInt():960;
            if(hudEditorResolution<1920){
                statusCardX=scaleOldCoordinate(statusCardX);statusCardY=scaleOldCoordinate(statusCardY);
                nearbyCardX=scaleOldCoordinate(nearbyCardX);nearbyCardY=scaleOldCoordinate(nearbyCardY);
                targetCardX=scaleOldCoordinate(targetCardX);targetCardY=scaleOldCoordinate(targetCardY);
                armorCardX=scaleOldCoordinate(armorCardX);armorCardY=scaleOldCoordinate(armorCardY);
                cpsCardX=scaleOldCoordinate(cpsCardX);cpsCardY=scaleOldCoordinate(cpsCardY);
                keysCardX=scaleOldCoordinate(keysCardX);keysCardY=scaleOldCoordinate(keysCardY);
                hudEditorResolution=1920;
            }
            HovaHud.showFps = getBoolean(json, "showFps", true);
            HovaHud.showPing = getBoolean(json, "showPing", true);
            HovaHud.showCoordinates = getBoolean(json, "showCoordinates", false);
            HovaHud.showArmorHud = getBoolean(json, "showArmorHud", true);
            HovaHud.showTargetHud = getBoolean(json, "showTargetHud", true);
            HovaHud.showPotionHud = getBoolean(json, "showPotionHud", true);
            HovaHud.showTotemCounter = getBoolean(json, "showTotemCounter", true);
            HovaHud.showWorldClock = getBoolean(json, "showWorldClock", false);
            HovaHud.showHealth = getBoolean(json, "showHealth", true);
            HovaHud.showHunger = getBoolean(json, "showHunger", true);
            HovaHud.showSpeed = getBoolean(json, "showSpeed", false);
            HovaHud.showDirection = getBoolean(json, "showDirection", false);
            HovaHud.showNear = getBoolean(json, "showNear", true);
            HovaHud.showBiome = getBoolean(json, "showBiome", false);
            HovaHud.showDimension = getBoolean(json, "showDimension", false);
            HovaHud.showExperience = getBoolean(json, "showExperience", true);
            HovaHud.showHeldItem = getBoolean(json, "showHeldItem", false);
            HovaHud.showKeystrokes = getBoolean(json, "showKeystrokes", true);
            HovaHud.showCompass = getBoolean(json, "showCompass", false);
            HovaHud.showCps = getBoolean(json, "showCps", false);
            HovaHud.showBlockBelow = getBoolean(json, "showBlockBelow", false);
            HovaHud.showBiomeTemp = getBoolean(json, "showBiomeTemp", false);
            HovaHud.showDroppedItems = getBoolean(json, "showDroppedItems", false);
            HovaHud.showNearbyMobs = getBoolean(json, "showNearbyMobs", false);
            HovaHud.showNearbyEntities = getBoolean(json, "showNearbyEntities", false);
            HovaHud.showEffectCount = getBoolean(json, "showEffectCount", false);
            HovaHud.showArmorAverage = getBoolean(json, "showArmorAverage", false);
            HovaHud.showEmptySlots = getBoolean(json, "showEmptySlots", false);
            HovaHud.showHotbarSlot = getBoolean(json, "showHotbarSlot", false);
            HovaHud.showOffhand = getBoolean(json, "showOffhand", false);
            HovaHud.showTargetDistance = getBoolean(json, "showTargetDistance", false);
            HovaHud.showTargetBlock = getBoolean(json, "showTargetBlock", false);
            HovaHud.showBlockLight = getBoolean(json, "showBlockLight", false);
            HovaHud.showSkyLight = getBoolean(json, "showSkyLight", false);
            HovaHud.showLightLevel = getBoolean(json, "showLightLevel", false);
            HovaHud.showWeather = getBoolean(json, "showWeather", false);
            HovaHud.showMoonPhase = getBoolean(json, "showMoonPhase", false);
            HovaHud.showDayCount = getBoolean(json, "showDayCount", false);
            HovaHud.showChunkCoords = getBoolean(json, "showChunkCoords", false);
            HovaHud.showYawPitch = getBoolean(json, "showYawPitch", false);
            HovaHud.showMiniSword = getBoolean(json, "showMiniSword", false);
            HovaHud.showMiniShield = getBoolean(json, "showMiniShield", false);
            HovaHud.showMiniBow = getBoolean(json, "showMiniBow", false);
            HovaHud.showMiniCrossbow = getBoolean(json, "showMiniCrossbow", false);
            HovaHud.showMiniTrident = getBoolean(json, "showMiniTrident", false);
            HovaHud.showMiniTotem = getBoolean(json, "showMiniTotem", false);
            HovaHud.showMiniPotion = getBoolean(json, "showMiniPotion", false);
            HovaHud.showMiniGoldenApple = getBoolean(json, "showMiniGoldenApple", false);
            HovaHud.showMiniPearl = getBoolean(json, "showMiniPearl", false);
            HovaHud.showMiniClock = getBoolean(json, "showMiniClock", false);
            HovaHud.showMiniCompass = getBoolean(json, "showMiniCompass", false);
            HovaHud.showMiniElytra = getBoolean(json, "showMiniElytra", false);
            HovaHud.showFlightStatus = getBoolean(json, "showFlightStatus", false);
            HovaHud.showHeldDurabilityBar = getBoolean(json, "showHeldDurabilityBar", false);
            HovaHud.showArmorDurabilityBars = getBoolean(json, "showArmorDurabilityBars", false);
            HovaHud.showEnchantMarker = getBoolean(json, "showEnchantMarker", false);
            HovaHud.showHotbarItemName = getBoolean(json, "showHotbarItemName", false);
            HovaHud.showEffectIcons = getBoolean(json, "showEffectIcons", false);
            HovaHud.showUseProgress = getBoolean(json, "showUseProgress", false);
            HovaHud.showOffhandIcon = getBoolean(json, "showOffhandIcon", false);
        } catch (Exception exception) {
            HovaVisualsClient.LOGGER.warn("Could not read Hova Visuals config; using defaults.", exception);
        }
    }

    /** Reload launcher-edited settings while Minecraft is running. */
    public static void reloadIfChanged() {
        try {
            if (Files.exists(FILE)) {
                long modified = Files.getLastModifiedTime(FILE).toMillis();
                long size = Files.size(FILE);
                if (modified != lastModified || size != lastSize) load();
            }
        } catch (IOException ignored) {}
    }

    public static void save() {
        JsonObject json = new JsonObject();
        json.addProperty("visualsEnabled", visualsEnabled);
        json.addProperty("openMenuKey", openMenuKey);
        json.addProperty("fpsStyle", fpsStyle);
        json.addProperty("fpsShowLabel", fpsShowLabel);
        json.addProperty("fpsShowIcon", fpsShowIcon);
        json.addProperty("standaloneFpsEnabled", standaloneFpsEnabled);
        json.addProperty("standaloneFpsX", standaloneFpsX);
        json.addProperty("standaloneFpsY", standaloneFpsY);
        json.addProperty("standaloneFpsScale", standaloneFpsScale);
        json.addProperty("timeToggleKey", timeToggleKey);
        json.addProperty("timeOverrideEnabled", timeOverrideEnabled);
        json.addProperty("localNight", localNight);
        json.addProperty("showTimeWidget", showTimeWidget);
        json.addProperty("animateInventory", animateInventory);
        json.addProperty("animateContainers", animateContainers);
        json.addProperty("animateClickGui", animateClickGui);
        json.addProperty("fpsBoost", fpsBoost);
        json.addProperty("cardPreset", cardPreset);
        json.addProperty("cardBackgroundColor", cardBackgroundColor);
        json.addProperty("cardBorderColor", cardBorderColor);
        json.addProperty("cardTextColor", cardTextColor);
        json.addProperty("cardAccentColor", cardAccentColor);
        json.addProperty("cardBackgroundAlpha", cardBackgroundAlpha);
        json.addProperty("cardBorderWidth", cardBorderWidth);
        json.addProperty("cardCornerRadius", cardCornerRadius);
        json.addProperty("cardGlow", cardGlow);
        json.addProperty("statusCardPosition", statusCardPosition);
        json.addProperty("nearbyCardPosition", nearbyCardPosition);
        json.addProperty("targetCardPosition", targetCardPosition);
        json.addProperty("armorCardPosition", armorCardPosition);
        json.addProperty("statusCardX",statusCardX); json.addProperty("statusCardY",statusCardY);
        json.addProperty("nearbyCardX",nearbyCardX); json.addProperty("nearbyCardY",nearbyCardY);
        json.addProperty("targetCardX",targetCardX); json.addProperty("targetCardY",targetCardY);
        json.addProperty("armorCardX",armorCardX); json.addProperty("armorCardY",armorCardY);
        json.addProperty("statusCardScale",statusCardScale); json.addProperty("nearbyCardScale",nearbyCardScale); json.addProperty("targetCardScale",targetCardScale); json.addProperty("armorCardScale",armorCardScale);
        json.addProperty("cpsCardX",cpsCardX); json.addProperty("cpsCardY",cpsCardY); json.addProperty("keysCardX",keysCardX); json.addProperty("keysCardY",keysCardY);
        json.addProperty("cpsCardScale",cpsCardScale); json.addProperty("keysCardScale",keysCardScale); json.addProperty("hudFont",hudFont); json.addProperty("hudEditorResolution",hudEditorResolution);
        json.addProperty("effectCardX",effectCardX);json.addProperty("effectCardY",effectCardY);json.addProperty("extrasCardX",extrasCardX);json.addProperty("extrasCardY",extrasCardY);json.addProperty("armorBarsCardX",armorBarsCardX);json.addProperty("armorBarsCardY",armorBarsCardY);json.addProperty("itemDurabilityCardX",itemDurabilityCardX);json.addProperty("itemDurabilityCardY",itemDurabilityCardY);
        json.addProperty("showFps", HovaHud.showFps);
        json.addProperty("showPing", HovaHud.showPing);
        json.addProperty("showCoordinates", HovaHud.showCoordinates);
        json.addProperty("showArmorHud", HovaHud.showArmorHud);
        json.addProperty("showTargetHud", HovaHud.showTargetHud);
        json.addProperty("showPotionHud", HovaHud.showPotionHud);
        json.addProperty("showTotemCounter", HovaHud.showTotemCounter);
        json.addProperty("showWorldClock", HovaHud.showWorldClock);
        json.addProperty("showHealth", HovaHud.showHealth);
        json.addProperty("showHunger", HovaHud.showHunger);
        json.addProperty("showSpeed", HovaHud.showSpeed);
        json.addProperty("showDirection", HovaHud.showDirection);
        json.addProperty("showNear", HovaHud.showNear);
        json.addProperty("showBiome", HovaHud.showBiome);
        json.addProperty("showDimension", HovaHud.showDimension);
        json.addProperty("showExperience", HovaHud.showExperience);
        json.addProperty("showHeldItem", HovaHud.showHeldItem);
        json.addProperty("showKeystrokes", HovaHud.showKeystrokes);
        json.addProperty("showCompass", HovaHud.showCompass);
        json.addProperty("showCps", HovaHud.showCps);
        json.addProperty("showBlockBelow", HovaHud.showBlockBelow);
        json.addProperty("showBiomeTemp", HovaHud.showBiomeTemp);
        json.addProperty("showDroppedItems", HovaHud.showDroppedItems);
        json.addProperty("showNearbyMobs", HovaHud.showNearbyMobs);
        json.addProperty("showNearbyEntities", HovaHud.showNearbyEntities);
        json.addProperty("showEffectCount", HovaHud.showEffectCount);
        json.addProperty("showArmorAverage", HovaHud.showArmorAverage);
        json.addProperty("showEmptySlots", HovaHud.showEmptySlots);
        json.addProperty("showHotbarSlot", HovaHud.showHotbarSlot);
        json.addProperty("showOffhand", HovaHud.showOffhand);
        json.addProperty("showTargetDistance", HovaHud.showTargetDistance);
        json.addProperty("showTargetBlock", HovaHud.showTargetBlock);
        json.addProperty("showBlockLight", HovaHud.showBlockLight);
        json.addProperty("showSkyLight", HovaHud.showSkyLight);
        json.addProperty("showLightLevel", HovaHud.showLightLevel);
        json.addProperty("showWeather", HovaHud.showWeather);
        json.addProperty("showMoonPhase", HovaHud.showMoonPhase);
        json.addProperty("showDayCount", HovaHud.showDayCount);
        json.addProperty("showChunkCoords", HovaHud.showChunkCoords);
        json.addProperty("showYawPitch", HovaHud.showYawPitch);
        json.addProperty("showMiniSword", HovaHud.showMiniSword);
        json.addProperty("showMiniShield", HovaHud.showMiniShield);
        json.addProperty("showMiniBow", HovaHud.showMiniBow);
        json.addProperty("showMiniCrossbow", HovaHud.showMiniCrossbow);
        json.addProperty("showMiniTrident", HovaHud.showMiniTrident);
        json.addProperty("showMiniTotem", HovaHud.showMiniTotem);
        json.addProperty("showMiniPotion", HovaHud.showMiniPotion);
        json.addProperty("showMiniGoldenApple", HovaHud.showMiniGoldenApple);
        json.addProperty("showMiniPearl", HovaHud.showMiniPearl);
        json.addProperty("showMiniClock", HovaHud.showMiniClock);
        json.addProperty("showMiniCompass", HovaHud.showMiniCompass);
        json.addProperty("showMiniElytra", HovaHud.showMiniElytra);
        json.addProperty("showFlightStatus", HovaHud.showFlightStatus);
        json.addProperty("showHeldDurabilityBar", HovaHud.showHeldDurabilityBar);
        json.addProperty("showArmorDurabilityBars", HovaHud.showArmorDurabilityBars);
        json.addProperty("showEnchantMarker", HovaHud.showEnchantMarker);
        json.addProperty("showHotbarItemName", HovaHud.showHotbarItemName);
        json.addProperty("showEffectIcons", HovaHud.showEffectIcons);
        json.addProperty("showUseProgress", HovaHud.showUseProgress);
        json.addProperty("showOffhandIcon", HovaHud.showOffhandIcon);
        try {
            Files.createDirectories(FILE.getParent());
            Files.writeString(FILE, GSON.toJson(json));
            lastModified = Files.getLastModifiedTime(FILE).toMillis();
            lastSize = Files.size(FILE);
        } catch (IOException exception) {
            HovaVisualsClient.LOGGER.warn("Could not save Hova Visuals config.", exception);
        }
    }

    private static int scaleOldCoordinate(int value) { return value < 0 ? value : Math.min(1920, value * 2); }

    private static int getPos(JsonObject json,String key){return json.has(key)?Math.max(-1,Math.min(10000,json.get(key).getAsInt())):-1;}

    private static float getScale(JsonObject json, String key) { return json.has(key) ? Math.max(0.2f, Math.min(2.0f, json.get(key).getAsFloat())) : 1.0f; }

    private static int getPosition(JsonObject json, String key, int fallback) { return json.has(key) ? Math.max(0, Math.min(3, json.get(key).getAsInt())) : fallback; }

    private static boolean getBoolean(JsonObject json, String key, boolean fallback) {
        return json.has(key) && json.get(key).isJsonPrimitive() ? json.get(key).getAsBoolean() : fallback;
    }
}
