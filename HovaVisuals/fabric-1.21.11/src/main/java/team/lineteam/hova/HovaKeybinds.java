package team.lineteam.hova;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import net.fabricmc.loader.api.FabricLoader;
import net.minecraft.client.util.InputUtil;
import net.minecraft.client.input.KeyInput;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.LinkedHashMap;
import java.util.Map;

public final class HovaKeybinds {
    private static final Gson GSON = new GsonBuilder().setPrettyPrinting().create();
    private static final Path FILE = FabricLoader.getInstance().getConfigDir().resolve("nova-keybinds.json");
    private static final Map<String,Integer> KEYS = new LinkedHashMap<>();
    private static final Map<String,Boolean> DOWN = new LinkedHashMap<>();
    private HovaKeybinds() {}
    public static void load() {
        KEYS.clear();
        KEYS.put("menu",344); KEYS.put("toggle",299); KEYS.put("markers",295); KEYS.put("editor",297); KEYS.put("time",298); KEYS.put("social",75);
        if (Files.exists(FILE)) try (var reader=Files.newBufferedReader(FILE)) {
            JsonObject json=JsonParser.parseReader(reader).getAsJsonObject();
            for(String id:KEYS.keySet()) if(json.has(id)) KEYS.put(id,json.get(id).getAsInt());
        } catch(Exception ignored) {}
        DOWN.clear();
        for(String id:KEYS.keySet()) DOWN.put(id,false);
    }
    public static int get(String id) { return KEYS.getOrDefault(id,-1); }
    public static void set(String id,int key) { if(KEYS.containsKey(id)){KEYS.put(id,key);save();} }
    public static void tick(net.minecraft.client.MinecraftClient client) {
        for(String id:KEYS.keySet()) {
            int key=get(id);
            boolean pressed=key>=0 && InputUtil.isKeyPressed(client.getWindow(),key);
            boolean was=DOWN.getOrDefault(id,false);
            DOWN.put(id,pressed);
            if(pressed && !was && client.player!=null) {
                switch(id) {
                    case "menu" -> OverlayBridge.toggle(client);
                    case "social" -> client.setScreen(new HovaSocialScreen());
                    case "toggle" -> { HovaConfig.visualsEnabled=!HovaConfig.visualsEnabled; HovaConfig.save(); }
                    case "markers" -> client.setScreen(new WaypointScreen());
                    case "editor" -> client.setScreen(new HovaHudEditorScreen());
                    case "time" -> {
                        if (!HovaConfig.timeOverrideEnabled) { HovaConfig.timeOverrideEnabled=true; HovaConfig.localNight=false; }
                        else if (!HovaConfig.localNight) HovaConfig.localNight=true;
                        else HovaConfig.timeOverrideEnabled=false;
                        HovaConfig.save();
                    }
                }
            }
        }
    }
    public static String name(int key) {
        return key<0 ? "НЕТ" : InputUtil.fromKeyCode(new KeyInput(key,0,0)).getLocalizedText().getString();
    }
    private static void save() {
        JsonObject json=new JsonObject(); KEYS.forEach(json::addProperty);
        try { Files.createDirectories(FILE.getParent()); Files.writeString(FILE,GSON.toJson(json)); } catch(Exception ignored) {}
    }
}
