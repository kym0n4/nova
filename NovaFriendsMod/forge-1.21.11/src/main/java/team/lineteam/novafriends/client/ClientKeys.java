package team.lineteam.novafriends.client;

import com.mojang.blaze3d.platform.InputConstants;
import net.minecraft.client.KeyMapping;
import net.minecraft.client.Minecraft;
import net.minecraftforge.api.distmarker.Dist;
import net.minecraftforge.client.event.RegisterKeyMappingsEvent;
import net.minecraftforge.event.TickEvent;
import net.minecraftforge.eventbus.api.SubscribeEvent;
import net.minecraftforge.fml.common.Mod;
import org.lwjgl.glfw.GLFW;
import team.lineteam.novafriends.NovaFriendsMod;

public final class ClientKeys {
    public static final KeyMapping OPEN_CHAT = new KeyMapping(
            "key.novafriends.open",
            InputConstants.Type.KEYSYM,
            GLFW.GLFW_KEY_K,
            "key.categories.novafriends"
    );

    private ClientKeys() {}

    @Mod.EventBusSubscriber(modid = NovaFriendsMod.MOD_ID, bus = Mod.EventBusSubscriber.Bus.MOD, value = Dist.CLIENT)
    public static final class ModEvents {
        @SubscribeEvent
        public static void registerKeys(RegisterKeyMappingsEvent event) {
            event.register(OPEN_CHAT);
        }
    }

    @Mod.EventBusSubscriber(modid = NovaFriendsMod.MOD_ID, bus = Mod.EventBusSubscriber.Bus.FORGE, value = Dist.CLIENT)
    public static final class GameEvents {
        @SubscribeEvent
        public static void onClientTick(TickEvent.ClientTickEvent.Post event) {
            Minecraft minecraft = Minecraft.getInstance();
            while (OPEN_CHAT.consumeClick()) {
                if (minecraft.player == null || minecraft.level == null) continue;
                if (minecraft.screen instanceof NovaFriendsScreen) minecraft.setScreen(null);
                else minecraft.setScreen(new NovaFriendsScreen());
            }
        }
    }
}
