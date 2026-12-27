package team.lineteam.hova;

import net.fabricmc.api.ClientModInitializer;
import net.fabricmc.fabric.api.client.event.lifecycle.v1.ClientTickEvents;
import net.minecraft.client.util.InputUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public final class HovaVisualsClient implements ClientModInitializer {
    public static final String MOD_ID = "hova_visuals";
    public static final Logger LOGGER = LoggerFactory.getLogger(MOD_ID);
    private static boolean menuKeyWasDown;

    @Override
    public void onInitializeClient() {
        HovaConfig.load();
        HovaHud.register();
        ClientTickEvents.END_CLIENT_TICK.register(client -> {
            if (client.player != null && HovaConfig.fpsBoost && !FpsBoostController.isActive()) FpsBoostController.apply(FpsBoostController.Preset.BALANCED);
            else if (!HovaConfig.fpsBoost && FpsBoostController.isActive()) FpsBoostController.disableAndRestore();

            // Poll the configured GLFW key directly. This works regardless of the active
            // vanilla screen and also picks up changes made by the standalone settings app.
            boolean down = InputUtil.isKeyPressed(client.getWindow(), HovaConfig.openMenuKey);
            if (down && !menuKeyWasDown) {
                if (client.currentScreen instanceof HovaClickGuiScreen) {
                    client.setScreen(null);
                    LOGGER.info("Hova Visuals menu closed.");
                } else {
                    client.setScreen(new HovaClickGuiScreen());
                    LOGGER.info("Hova Visuals menu opened.");
                }
            }
            menuKeyWasDown = down;
        });
        LOGGER.info("Hova Visuals loaded. Press the configured key (default F6) to open the menu.");
    }
}
