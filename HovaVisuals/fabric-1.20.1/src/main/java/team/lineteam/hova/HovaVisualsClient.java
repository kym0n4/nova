package team.lineteam.hova;

import net.fabricmc.api.ClientModInitializer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * Client entrypoint for Hova Visuals.
 * Visual modules are initialized here as they become available.
 */
public final class HovaVisualsClient implements ClientModInitializer {
    public static final String MOD_ID = "hova_visuals";
    public static final Logger LOGGER = LoggerFactory.getLogger(MOD_ID);

    @Override
    public void onInitializeClient() {
        LOGGER.info("Hova Visuals client initialized.");
    }
}
