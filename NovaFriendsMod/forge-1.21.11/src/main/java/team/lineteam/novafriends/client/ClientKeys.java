package team.lineteam.novafriends.client;

import net.minecraft.client.Minecraft;
import net.minecraftforge.api.distmarker.Dist;
import net.minecraftforge.event.TickEvent;
import net.minecraftforge.eventbus.api.SubscribeEvent;
import net.minecraftforge.fml.common.Mod;
import org.lwjgl.glfw.GLFW;
import team.lineteam.novafriends.NovaFriendsMod;

public final class ClientKeys {
    private static boolean kWasDown;

    private ClientKeys() {}

    @Mod.EventBusSubscriber(modid = NovaFriendsMod.MOD_ID, bus = Mod.EventBusSubscriber.Bus.FORGE, value = Dist.CLIENT)
    public static final class GameEvents {
        @SubscribeEvent
        public static void onClientTick(TickEvent.ClientTickEvent.Post event) {
            Minecraft minecraft = Minecraft.getInstance();
            long window = minecraft.getWindow().getWindow();
            boolean kDown = GLFW.glfwGetKey(window, GLFW.GLFW_KEY_K) == GLFW.GLFW_PRESS;
            if (kDown && !kWasDown && (minecraft.screen == null || minecraft.screen instanceof NovaFriendsScreen)) {
                if (minecraft.player != null && minecraft.level != null) {
                    if (minecraft.screen instanceof NovaFriendsScreen) minecraft.setScreen(null);
                    else minecraft.setScreen(new NovaFriendsScreen());
                }
            }
            kWasDown = kDown;
        }
    }
}
