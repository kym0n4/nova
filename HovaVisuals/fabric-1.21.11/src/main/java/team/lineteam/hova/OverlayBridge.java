package team.lineteam.hova;

import net.minecraft.client.MinecraftClient;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.concurrent.CompletableFuture;

public final class OverlayBridge {
    private static final HttpClient HTTP = HttpClient.newBuilder()
            .connectTimeout(Duration.ofMillis(250)).build();

    private OverlayBridge() {}

    public static void toggle(MinecraftClient client) {
        HttpRequest request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:47831/toggle"))
                .timeout(Duration.ofMillis(500))
                .POST(HttpRequest.BodyPublishers.noBody())
                .build();
        CompletableFuture.supplyAsync(() -> {
            try {
                return HTTP.send(request, HttpResponse.BodyHandlers.discarding()).statusCode() == 200;
            } catch (Exception ignored) {
                return false;
            }
        }).thenAccept(available -> {
            if (!available) client.execute(() -> {
                if (client.player != null && client.world != null) {
                    if (client.currentScreen instanceof HovaClickGuiScreen) client.setScreen(null);
                    else client.setScreen(new HovaClickGuiScreen());
                }
            });
        });
    }
}
