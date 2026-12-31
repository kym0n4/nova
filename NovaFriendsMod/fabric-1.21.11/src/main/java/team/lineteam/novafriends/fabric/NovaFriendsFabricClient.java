package team.lineteam.novafriends.fabric;

import com.mojang.blaze3d.platform.InputConstants;
import net.fabricmc.api.ClientModInitializer;
import net.fabricmc.fabric.api.client.event.lifecycle.v1.ClientTickEvents;
import net.fabricmc.fabric.api.client.keybinding.v1.KeyBindingHelper;
import net.minecraft.client.KeyMapping;
import net.minecraft.client.Minecraft;
import net.minecraft.resources.ResourceLocation;
import org.lwjgl.glfw.GLFW;
import team.lineteam.novafriends.client.NovaFriendsScreen;

public final class NovaFriendsFabricClient implements ClientModInitializer {
    private static KeyMapping openChat;
    private static final KeyMapping.Category CATEGORY = KeyMapping.Category.register(ResourceLocation.fromNamespaceAndPath("novafriends", "main"));

    @Override
    public void onInitializeClient() {
        openChat = KeyBindingHelper.registerKeyBinding(new KeyMapping(
                "key.novafriends.open",
                InputConstants.Type.KEYSYM,
                GLFW.GLFW_KEY_K,
                CATEGORY
        ));
        ClientTickEvents.END_CLIENT_TICK.register(client -> {
            while (openChat.consumeClick()) {
                if (client.player == null || client.level == null) continue;
                if (client.screen instanceof NovaFriendsScreen) client.setScreen(null);
                else client.setScreen(new NovaFriendsScreen());
            }
        });
    }
}
