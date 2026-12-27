package team.lineteam.hova;

import net.fabricmc.api.ClientModInitializer;
import net.fabricmc.fabric.api.client.event.lifecycle.v1.ClientTickEvents;
import net.fabricmc.fabric.api.client.keybinding.v1.KeyBindingHelper;
import net.minecraft.client.option.KeyBinding;
import net.minecraft.client.util.InputUtil;
import org.lwjgl.glfw.GLFW;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public final class HovaVisualsClient implements ClientModInitializer {
    public static final String MOD_ID = "hova_visuals";
    public static final Logger LOGGER = LoggerFactory.getLogger(MOD_ID);
    private static KeyBinding openMenuKey;

    @Override
    public void onInitializeClient() {
        HovaConfig.load();
        openMenuKey = KeyBindingHelper.registerKeyBinding(new KeyBinding(
            "key.hova_visuals.open_menu",
            InputUtil.Type.KEYSYM,
            HovaConfig.openMenuKey,
            KeyBinding.Category.MISC
        ));
        HovaHud.register();
        ClientTickEvents.END_CLIENT_TICK.register(client -> {
            if (client.player != null && HovaConfig.fpsBoost && !FpsBoostController.isActive()) FpsBoostController.apply(FpsBoostController.Preset.BALANCED);
            else if (!HovaConfig.fpsBoost && FpsBoostController.isActive()) FpsBoostController.disableAndRestore();
            while (openMenuKey.wasPressed()) {
                // F6 must toggle Hova even when another vanilla screen is open.
                if (client.currentScreen instanceof HovaClickGuiScreen) {
                    client.setScreen(null);
                    LOGGER.info("Hova Visuals menu closed.");
                } else {
                    client.setScreen(new HovaClickGuiScreen());
                    LOGGER.info("Hova Visuals menu opened.");
                }
            }
        });
        LOGGER.info("Hova Visuals loaded. Menu key: configured key (changeable in Hova settings or Minecraft Controls).");
    }
}
