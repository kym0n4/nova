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
    private static boolean timeKeyWasDown;

    @Override
    public void onInitializeClient() {
        HovaConfig.load();
        HovaHud.register();
        ClientTickEvents.END_CLIENT_TICK.register(client -> {
            HovaConfig.reloadIfChanged();
            if (HovaConfig.visualsEnabled && client.player != null && HovaConfig.fpsBoost && !FpsBoostController.isActive()) FpsBoostController.apply(FpsBoostController.Preset.BALANCED);
            else if ((!HovaConfig.visualsEnabled || !HovaConfig.fpsBoost) && FpsBoostController.isActive()) FpsBoostController.disableAndRestore();

            // Poll the configured GLFW key directly. This works regardless of the active
            // vanilla screen and also picks up changes made by the standalone settings app.
            boolean down = InputUtil.isKeyPressed(client.getWindow(), HovaConfig.openMenuKey);
            boolean timeDown = InputUtil.isKeyPressed(client.getWindow(), HovaConfig.timeToggleKey);
            if (HovaConfig.visualsEnabled && timeDown && !timeKeyWasDown) {
                HovaConfig.timeOverrideEnabled = !HovaConfig.timeOverrideEnabled;
                HovaConfig.save();
                LOGGER.info("Local time override {}", HovaConfig.timeOverrideEnabled ? (HovaConfig.localNight ? "night" : "day") : "world time");
            }
            timeKeyWasDown = timeDown;
            if (HovaConfig.visualsEnabled && client.world != null && HovaConfig.timeOverrideEnabled) {
                // ClientWorld only: no packets or commands are sent to the server.
                client.world.setTime(0L, HovaConfig.localNight ? 18000L : 6000L, false);
            }
            if (down && !menuKeyWasDown) {
                if (client.currentScreen instanceof HovaClickGuiScreen) {
                    client.setScreen(null);
                    LOGGER.info("Nova Visuals menu closed.");
                } else {
                    client.setScreen(new HovaClickGuiScreen());
                    LOGGER.info("Nova Visuals menu opened.");
                }
            }
            menuKeyWasDown = down;
        });
        LOGGER.info("Nova Visuals loaded. Default menu key Right Shift; local day/night toggle F7.");
    }
}
