package team.lineteam.novafriends.fabric;

import net.fabricmc.api.ClientModInitializer;
import net.fabricmc.fabric.api.client.event.lifecycle.v1.ClientTickEvents;
import net.minecraft.client.Minecraft;
import org.lwjgl.glfw.GLFW;
import team.lineteam.novafriends.client.NovaFriendsScreen;

public final class NovaFriendsFabricClient implements ClientModInitializer {
    private static boolean kWasDown;

    @Override
    public void onInitializeClient() {
        ClientTickEvents.END_CLIENT_TICK.register(client -> {
            long window = client.getWindow().getWindow();
            boolean kDown = GLFW.glfwGetKey(window, GLFW.GLFW_KEY_K) == GLFW.GLFW_PRESS;
            if (kDown && !kWasDown && (client.screen == null || client.screen instanceof NovaFriendsScreen)) {
                if (client.player != null && client.level != null) {
                    if (client.screen instanceof NovaFriendsScreen) client.setScreen(null);
                    else client.setScreen(new NovaFriendsScreen());
                }
            }
            kWasDown = kDown;
        });
    }
}
