package team.lineteam.hova.mixin;

import team.lineteam.hova.HovaHud;

import net.minecraft.client.gui.DrawContext;
import net.minecraft.client.gui.hud.InGameHud;
import net.minecraft.client.render.RenderTickCounter;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

/** Avoid drawing Minecraft's duplicate status-effect list when Hova's HUD owns it. */
@Mixin(InGameHud.class)
public abstract class HideVanillaStatusEffectsMixin {
    @Inject(method = "renderStatusEffectOverlay", at = @At("HEAD"), cancellable = true)
    private void hova$hideVanillaStatusEffects(DrawContext context, RenderTickCounter tickCounter, CallbackInfo ci) {
        if (HovaHud.showPotionHud || HovaHud.showEffectIcons) ci.cancel();
    }
}
