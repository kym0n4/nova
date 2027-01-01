package dev.nova.skin;
import net.fabricmc.api.ClientModInitializer;
import net.fabricmc.loader.api.FabricLoader;
import net.minecraft.client.MinecraftClient;
import net.minecraft.client.texture.NativeImage;
import net.minecraft.client.texture.NativeImageBackedTexture;
import net.minecraft.util.Identifier;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
public final class NovaLocalSkin implements ClientModInitializer {
 public static final Identifier TEXTURE_ID = new Identifier("nova_local_skin", "local_player");
 private static boolean loaded, available;
 @Override public void onInitializeClient() { }
 public static synchronized Identifier getLocalSkin(Identifier original) {
  if (loaded) return available ? TEXTURE_ID : original;
  loaded = true;
  Path file = FabricLoader.getInstance().getConfigDir().resolve("nova-skin.png");
  if (!Files.isRegularFile(file)) return original;
  try (InputStream input = Files.newInputStream(file)) {
   NativeImage image = NativeImage.read(input);
   if (image.getWidth()!=64 || image.getHeight()!=64) { image.close(); System.err.println("[Nova Local Skin] Expected a 64x64 PNG: "+file); return original; }
   MinecraftClient.getInstance().getTextureManager().registerTexture(TEXTURE_ID, new NativeImageBackedTexture(image));
   available = true; System.out.println("[Nova Local Skin] Loaded local player skin from "+file); return TEXTURE_ID;
  } catch (Exception error) { System.err.println("[Nova Local Skin] Could not load skin: "+error.getMessage()); return original; }
 }
}
