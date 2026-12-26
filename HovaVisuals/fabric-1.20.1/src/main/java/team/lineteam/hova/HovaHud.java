package team.lineteam.hova;

import net.fabricmc.fabric.api.client.rendering.v1.HudRenderCallback;
import net.minecraft.client.MinecraftClient;
import net.minecraft.client.network.PlayerListEntry;
import net.minecraft.util.math.BlockPos;

/** Simple optional information HUD. All elements are client-side and cosmetic. */
public final class HovaHud {
    public static boolean showFps = true;
    public static boolean showPing = true;
    public static boolean showCoordinates = false;

    private HovaHud() {}

    public static void register() {
        HudRenderCallback.EVENT.register((drawContext, tickDelta) -> {
            MinecraftClient client = MinecraftClient.getInstance();
            if (client.player == null || client.options.hudHidden) return;

            int x = 8;
            int y = 8;
            if (showFps) {
                drawContext.drawTextWithShadow(client.textRenderer, "FPS: " + client.getCurrentFps(), x, y, 0xFF72E6A1);
                y += 12;
            }
            if (showPing && client.getNetworkHandler() != null) {
                PlayerListEntry entry = client.getNetworkHandler().getPlayerListEntry(client.player.getUuid());
                if (entry != null) {
                    drawContext.drawTextWithShadow(client.textRenderer, "PING: " + entry.getLatency() + " ms", x, y, 0xFFE0E8E2);
                    y += 12;
                }
            }
            if (showCoordinates) {
                BlockPos pos = client.player.getBlockPos();
                drawContext.drawTextWithShadow(client.textRenderer,
                    "XYZ: " + pos.getX() + " / " + pos.getY() + " / " + pos.getZ(), x, y, 0xFFE0E8E2);
            }
        });
    }
}
