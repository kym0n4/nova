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
    private HovaConfig() {}

    public static void load() {
        if (!Files.exists(FILE)) return;
        try (var reader = Files.newBufferedReader(FILE)) {
            JsonObject json = JsonParser.parseReader(reader).getAsJsonObject();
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
        } catch (Exception exception) {
            HovaVisualsClient.LOGGER.warn("Could not read Hova Visuals config; using defaults.", exception);
        }
    }

    public static void save() {
        JsonObject json = new JsonObject();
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
        try {
            Files.createDirectories(FILE.getParent());
            Files.writeString(FILE, GSON.toJson(json));
        } catch (IOException exception) {
            HovaVisualsClient.LOGGER.warn("Could not save Hova Visuals config.", exception);
        }
    }

    private static boolean getBoolean(JsonObject json, String key, boolean fallback) {
        return json.has(key) && json.get(key).isJsonPrimitive() ? json.get(key).getAsBoolean() : fallback;
    }
}
