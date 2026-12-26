package team.lineteam.hova;

import net.minecraft.client.MinecraftClient;
import net.minecraft.client.option.CloudRenderMode;
import net.minecraft.client.option.GameOptions;
import net.minecraft.client.option.ParticlesMode;

/**
 * Applies reversible, client-side graphics reductions.
 * The user's current values are captured once and restored when disabled.
 */
public final class FpsBoostController {
    public enum Preset { BALANCED, PERFORMANCE, POTATO }

    private static Snapshot previous;
    private static boolean active;

    private FpsBoostController() {}

    public static boolean isActive() { return active; }

    public static void apply(Preset preset) {
        MinecraftClient client = MinecraftClient.getInstance();
        if (client == null || client.options == null) return;
        GameOptions options = client.options;
        if (!active) previous = Snapshot.capture(options);

        options.getParticles().setValue(ParticlesMode.MINIMAL);
        options.getCloudRenderMode().setValue(CloudRenderMode.OFF);

        switch (preset) {
            case BALANCED -> {
                options.getEntityDistanceScaling().setValue(0.75);
                options.getBiomeBlendRadius().setValue(2);
            }
            case PERFORMANCE -> {
                options.getEntityDistanceScaling().setValue(0.5);
                options.getBiomeBlendRadius().setValue(1);
            }
            case POTATO -> {
                options.getEntityDistanceScaling().setValue(0.25);
                options.getBiomeBlendRadius().setValue(0);
                options.getViewDistance().setValue(Math.min(options.getViewDistance().getValue(), 6));
            }
        }
        active = true;
        options.write();
    }

    public static void disableAndRestore() {
        MinecraftClient client = MinecraftClient.getInstance();
        if (!active || previous == null || client == null || client.options == null) return;
        previous.restore(client.options);
        previous = null;
        active = false;
        client.options.write();
    }

    private record Snapshot(ParticlesMode particles, CloudRenderMode clouds,
                            double entityDistance, int biomeBlend, int viewDistance) {
        static Snapshot capture(GameOptions o) {
            return new Snapshot(o.getParticles().getValue(), o.getCloudRenderMode().getValue(),
                o.getEntityDistanceScaling().getValue(), o.getBiomeBlendRadius().getValue(),
                o.getViewDistance().getValue());
        }
        void restore(GameOptions o) {
            o.getParticles().setValue(particles);
            o.getCloudRenderMode().setValue(clouds);
            o.getEntityDistanceScaling().setValue(entityDistance);
            o.getBiomeBlendRadius().setValue(biomeBlend);
            o.getViewDistance().setValue(viewDistance);
        }
    }
}
