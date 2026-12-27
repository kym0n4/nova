package team.lineteam.hova.mixin;

import net.minecraft.client.gui.DrawContext;
import net.minecraft.client.gui.screen.Screen;
import net.minecraft.client.MinecraftClient;
import net.minecraft.client.gui.screen.ingame.HandledScreen;
import net.minecraft.client.gui.screen.ingame.InventoryScreen;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

import java.util.Map;
import java.util.WeakHashMap;

@Mixin(HandledScreen.class)
public abstract class ScreenAnimationMixin {
    @Unique private static final Map<Screen, Long> HOVA_OPEN_TIMES = new WeakHashMap<>();
    @Unique private boolean hova$matrixPushed;

    @Inject(method = "render", at = @At("HEAD"))
    private void hova$animateOpen(DrawContext context, int mouseX, int mouseY, float delta, CallbackInfo ci) {
        Screen screen = (Screen) (Object) this;
        if (!(screen instanceof HandledScreen<?>)) return;
        boolean inventory = screen instanceof InventoryScreen;
        if (inventory ? !team.lineteam.hova.HovaConfig.animateInventory : !team.lineteam.hova.HovaConfig.animateContainers) return;

        long now = System.currentTimeMillis();
        long started;
        synchronized (HOVA_OPEN_TIMES) {
            started = HOVA_OPEN_TIMES.computeIfAbsent(screen, ignored -> now);
        }
        float progress = Math.min(1.0f, Math.max(0.0f, (now - started) / 190.0f));
        float eased = 1.0f - (float) Math.pow(1.0f - progress, 3.0);
        float scale = 0.94f + 0.06f * eased;
        float offsetY = (1.0f - eased) * 9.0f;
        context.getMatrices().push();
        int screenWidth = MinecraftClient.getInstance().getWindow().getScaledWidth();
        int screenHeight = MinecraftClient.getInstance().getWindow().getScaledHeight();
        context.getMatrices().translate(screenWidth / 2.0, screenHeight / 2.0 + offsetY, 0.0);
        context.getMatrices().scale(scale, scale, 1.0f);
        context.getMatrices().translate(-screenWidth / 2.0, -screenHeight / 2.0, 0.0);
        hova$matrixPushed = true;
    }

    @Inject(method = "render", at = @At("TAIL"))
    private void hova$restoreMatrix(DrawContext context, int mouseX, int mouseY, float delta, CallbackInfo ci) {
        if (hova$matrixPushed) {
            context.getMatrices().pop();
            hova$matrixPushed = false;
        }
    }
}