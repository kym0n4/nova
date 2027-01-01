package dev.nova.skin;

import net.fabricmc.api.ClientModInitializer;
import net.fabricmc.loader.api.FabricLoader;
import net.minecraft.client.MinecraftClient;
import net.minecraft.client.texture.NativeImageBackedTexture;
import net.minecraft.entity.player.SkinTextures;
import net.minecraft.util.AssetInfo;
import net.minecraft.util.Identifier;
import net.minecraft.client.texture.NativeImage;

import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;

public final class NovaLocalSkin implements ClientModInitializer {
    public static final Identifier TEXTURE_ID = Identifier.of("nova_local_skin", "local_player");
    private static boolean loaded;
    private static boolean available;

    @Override
    public void onInitializeClient() {
        // The texture is loaded lazily on the render/client thread when the local player's skin is requested.
    }

    public static synchronized boolean loadIfPresent() {
        if (loaded) return available;
        loaded = true;
        Path file = FabricLoader.getInstance().getConfigDir().resolve("nova-skin.png");
        if (!Files.isRegularFile(file)) return false;
        try (InputStream input = Files.newInputStream(file)) {
            NativeImage image = NativeImage.read(input);
            if (image.getWidth() != 64 || image.getHeight() != 64) {
                image.close();
                System.err.println("[Nova Local Skin] Expected a 64x64 PNG: " + file);
                return false;
            }
            MinecraftClient.getInstance().getTextureManager().registerTexture(
                TEXTURE_ID, new NativeImageBackedTexture(() -> "Nova Local Skin", image)
            );
            available = true;
            System.out.println("[Nova Local Skin] Loaded local player skin from " + file);
        } catch (Exception error) {
            System.err.println("[Nova Local Skin] Could not load skin: " + error.getMessage());
        }
        return available;
    }

    public static SkinTextures replace(SkinTextures original) {
        if (!loadIfPresent()) return original;
        return new SkinTextures(
            new AssetInfo.TextureAssetInfo(TEXTURE_ID),
            original.cape(), original.elytra(), original.model(), false
        );
    }
}
