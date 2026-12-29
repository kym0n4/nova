package team.lineteam.hova;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.reflect.TypeToken;
import net.fabricmc.loader.api.FabricLoader;
import net.minecraft.client.MinecraftClient;
import net.minecraft.client.gui.DrawContext;
import net.minecraft.util.math.BlockPos;
import java.lang.reflect.Type;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

/** Client-side saved waypoints. No server commands or packets are used. */
public final class WaypointManager {
    public record Waypoint(String name, String dimension, int x, int y, int z) {}
    private static final Gson GSON = new GsonBuilder().setPrettyPrinting().create();
    private static final Type LIST_TYPE = new TypeToken<List<Waypoint>>(){}.getType();
    private static final Path FILE = FabricLoader.getInstance().getConfigDir().resolve("nova-waypoints.json");
    private static final List<Waypoint> POINTS = new ArrayList<>();
    private static boolean loaded;
    private WaypointManager() {}

    public static synchronized List<Waypoint> all() { load(); return List.copyOf(POINTS); }
    public static synchronized void addCurrent(String name) {
        MinecraftClient client = MinecraftClient.getInstance();
        if (client.player == null || client.world == null) return;
        BlockPos p = client.player.getBlockPos();
        String dim = client.world.getRegistryKey().getValue().toString();
        POINTS.add(new Waypoint(name == null || name.isBlank() ? "Метка " + (POINTS.size()+1) : name, dim, p.getX(), p.getY(), p.getZ()));
        save();
    }
    public static synchronized void remove(int index) { load(); if(index>=0&&index<POINTS.size()){POINTS.remove(index);save();} }
    public static synchronized void clear() { load(); POINTS.clear(); save(); }
    private static void load() {
        if (loaded) return; loaded=true;
        try { if(Files.exists(FILE)){List<Waypoint> data=GSON.fromJson(Files.readString(FILE),LIST_TYPE);if(data!=null)POINTS.addAll(data);} }
        catch(Exception e){HovaVisualsClient.LOGGER.warn("Could not load Nova waypoints",e);}
    }
    private static void save() {
        try { Files.createDirectories(FILE.getParent());Files.writeString(FILE,GSON.toJson(POINTS)); }
        catch(Exception e){HovaVisualsClient.LOGGER.warn("Could not save Nova waypoints",e);}
    }
    public static void renderHud(DrawContext c) {
        MinecraftClient mc=MinecraftClient.getInstance();
        if(mc.player==null||mc.world==null||mc.options.hudHidden)return;
        List<Waypoint> points=all(); int y=8,shown=0;
        String dim=mc.world.getRegistryKey().getValue().toString();
        for(Waypoint p:points){
            if(!p.dimension().equals(dim))continue;
            double dx=p.x()+0.5-mc.player.getX(), dz=p.z()+0.5-mc.player.getZ();
            int distance=(int)Math.round(Math.sqrt(dx*dx+dz*dz));
            double bearing=(Math.toDegrees(Math.atan2(-dx,dz))-mc.player.getYaw()+360.0)%360.0;
            String[] arrows={"↑","↖","←","↙","↓","↘","→","↗"};
            String arrow=arrows[(int)Math.round(bearing/45.0)%8];
            String line=arrow+" "+p.name()+"  "+distance+"м";
            int w=mc.textRenderer.getWidth(line)+12;
            c.fill(7,y-3,7+w,y+11,0xB8101020);
            c.fill(7,y-3,9,y+11,0xFF9B78FF);
            c.drawTextWithShadow(mc.textRenderer,line,12,y,0xFFEDE7FF);
            y+=16;if(++shown==6)break;
        }
    }
}