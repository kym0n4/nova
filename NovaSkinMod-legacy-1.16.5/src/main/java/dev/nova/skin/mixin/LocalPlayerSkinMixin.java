package dev.nova.skin.mixin;
import dev.nova.skin.NovaLocalSkin;
import net.minecraft.client.MinecraftClient;
import net.minecraft.client.network.AbstractClientPlayerEntity;
import net.minecraft.util.Identifier;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
@Mixin(AbstractClientPlayerEntity.class)
public abstract class LocalPlayerSkinMixin {
 @Inject(method="getSkinTexture", at=@At("RETURN"), cancellable=true)
 private void nova$useLocalSkin(CallbackInfoReturnable<Identifier> cir) {
  if ((Object)this == MinecraftClient.getInstance().player) cir.setReturnValue(NovaLocalSkin.getLocalSkin(cir.getReturnValue()));
 }
}
