package team.lineteam.novafriends.client;

import com.google.gson.*;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.client.gui.components.Button;
import net.minecraft.client.gui.components.EditBox;
import net.minecraft.client.gui.screens.Screen;
import net.minecraft.network.chat.Component;

import java.net.URI;
import java.net.http.*;
import java.nio.file.*;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;

public final class NovaFriendsScreen extends Screen {
    private static final Gson GSON = new Gson();
    private static final HttpClient HTTP = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();
    private static final ExecutorService IO = Executors.newFixedThreadPool(2, r -> {
        Thread t = new Thread(r, "NovaFriends-Forge-IO"); t.setDaemon(true); return t;
    });
    private static final Path CONFIG = Minecraft.getInstance().gameDirectory.toPath().resolve("config").resolve("nova-social.json");

    private String baseUrl = "", token = "", status = "Подключение к Nova Friends…";
    private String selectedId = "", selectedName = "", ownId = "";
    private boolean selectedGroup;
    private final List<Person> friends = new ArrayList<>();
    private final List<Group> groups = new ArrayList<>();
    private final List<ChatMessage> messages = new ArrayList<>();
    private EditBox composer;
    private int pollTicks;

    private record Person(String id, String nick) {}
    private record Group(String id, String name) {}
    private record ChatMessage(String author, String text, boolean mine) {}

    public NovaFriendsScreen() { super(Component.literal("Nova Friends")); }

    @Override
    protected void init() {
        loadConfig();
        if (token.isBlank()) {
            status = "Сначала войди в Nova Friends через NovaLauncher.";
        } else {
            refreshLists();
        }
        rebuildNovaWidgets();
    }

    private void loadConfig() {
        try {
            JsonObject config = JsonParser.parseString(Files.readString(CONFIG)).getAsJsonObject();
            baseUrl = config.get("serverUrl").getAsString().replaceAll("/+$", "");
            token = config.get("token").getAsString();
        } catch (Exception ignored) {
            status = "Не найдена сессия. Войди в Nova Friends через лаунчер.";
        }
    }

    private JsonObject request(String route, String method, JsonObject body) throws Exception {
        HttpRequest.Builder builder = HttpRequest.newBuilder(URI.create(baseUrl + route))
                .timeout(Duration.ofSeconds(10)).header("Authorization", "Bearer " + token)
                .header("Content-Type", "application/json");
        if ("POST".equals(method)) builder.POST(HttpRequest.BodyPublishers.ofString(body == null ? "{}" : GSON.toJson(body)));
        else builder.GET();
        HttpResponse<String> response = HTTP.send(builder.build(), HttpResponse.BodyHandlers.ofString());
        JsonObject result = JsonParser.parseString(response.body()).getAsJsonObject();
        if (response.statusCode() < 200 || response.statusCode() >= 300)
            throw new IllegalStateException(result.has("error") ? result.get("error").getAsString() : "Ошибка Nova Friends");
        return result;
    }

    private void refreshLists() {
        if (token.isBlank()) return;
        status = "Загружаю друзей и группы…";
        IO.submit(() -> {
            try {
                JsonObject me = request("/v1/me", "GET", null);
                JsonObject friendData = request("/v1/friends", "GET", null);
                JsonObject groupData = request("/v1/groups", "GET", null);
                List<Person> nextFriends = new ArrayList<>();
                for (JsonElement e : friendData.getAsJsonArray("friends")) {
                    JsonObject p = e.getAsJsonObject();
                    nextFriends.add(new Person(p.get("id").getAsString(), p.get("nick").getAsString()));
                }
                List<Group> nextGroups = new ArrayList<>();
                for (JsonElement e : groupData.getAsJsonArray("groups")) {
                    JsonObject g = e.getAsJsonObject();
                    nextGroups.add(new Group(g.get("id").getAsString(), g.get("name").getAsString()));
                }
                String userId = me.getAsJsonObject("user").get("id").getAsString();
                Minecraft.getInstance().execute(() -> {
                    ownId = userId; friends.clear(); friends.addAll(nextFriends);
                    groups.clear(); groups.addAll(nextGroups);
                    status = "Друзей: " + friends.size() + " · групп: " + groups.size();
                    rebuildNovaWidgets();
                    if (!selectedId.isBlank()) refreshMessages();
                });
            } catch (Exception e) {
                Minecraft.getInstance().execute(() -> { status = e.getMessage(); rebuildNovaWidgets(); });
            }
        });
    }

    private void rebuildNovaWidgets() {
        clearWidgets();
        int left = width / 2 - 210, top = height / 2 - 145;
        addRenderableWidget(Button.builder(Component.literal("Обновить"), b -> refreshLists()).bounds(left + 8, top + 8, 92, 20).build());
        addRenderableWidget(Button.builder(Component.literal("Закрыть"), b -> onClose()).bounds(left + 320, top + 8, 92, 20).build());
        int y = top + 38;
        for (Person p : friends) {
            if (y > top + 164) break;
            addRenderableWidget(Button.builder(Component.literal(p.nick()), b -> openChat(p.id(), p.nick(), false))
                    .bounds(left + 8, y, 94, 20).build());
            y += 23;
        }
        y = top + 190;
        for (Group g : groups) {
            if (y > top + 235) break;
            addRenderableWidget(Button.builder(Component.literal("◆ " + g.name()), b -> openChat(g.id(), g.name(), true))
                    .bounds(left + 8, y, 94, 20).build());
            y += 23;
        }
        composer = new EditBox(font, left + 110, top + 248, 230, 20, Component.literal("Сообщение"));
        composer.setMaxLength(2000);
        composer.setHint(Component.literal("Напиши сообщение…"));
        addRenderableWidget(composer);
        addRenderableWidget(Button.builder(Component.literal("Отправить"), b -> sendMessage())
                .bounds(left + 344, top + 248, 68, 20).build());
    }

    private void openChat(String id, String name, boolean group) {
        selectedId = id; selectedName = name; selectedGroup = group;
        messages.clear(); refreshMessages();
    }

    private void refreshMessages() {
        if (selectedId.isBlank()) return;
        String route = selectedGroup ? "/v1/groups/" + selectedId + "/messages" : "/v1/messages/" + selectedId;
        IO.submit(() -> {
            try {
                JsonArray array = request(route, "GET", null).getAsJsonArray("messages");
                List<ChatMessage> next = new ArrayList<>();
                for (JsonElement e : array) {
                    JsonObject m = e.getAsJsonObject();
                    String from = m.has("from") ? m.get("from").getAsString() : "";
                    String author = m.has("fromNick") ? m.get("fromNick").getAsString() : (from.equals(ownId) ? "Ты" : "Друг");
                    next.add(new ChatMessage(author, m.get("text").getAsString(), from.equals(ownId)));
                }
                Minecraft.getInstance().execute(() -> { messages.clear(); messages.addAll(next); status = "Чат: " + selectedName; });
            } catch (Exception e) {
                Minecraft.getInstance().execute(() -> status = e.getMessage());
            }
        });
    }

    private void sendMessage() {
        if (selectedId.isBlank() || composer == null) { status = "Сначала выбери друга или группу."; return; }
        String text = composer.getValue().trim();
        if (text.isEmpty()) return;
        composer.setValue("");
        JsonObject body = new JsonObject(); body.addProperty("text", text);
        String route = selectedGroup ? "/v1/groups/" + selectedId + "/messages" : "/v1/messages/" + selectedId;
        IO.submit(() -> {
            try { request(route, "POST", body); refreshMessages(); }
            catch (Exception e) { Minecraft.getInstance().execute(() -> status = e.getMessage()); }
        });
    }

    @Override
    public void tick() {
        super.tick();
        if (!selectedId.isBlank() && ++pollTicks >= 100) {
            pollTicks = 0;
            refreshMessages();
        }
    }

    @Override
    public void render(GuiGraphics graphics, int mouseX, int mouseY, float partialTick) {
        renderBackground(graphics, mouseX, mouseY, partialTick);
        int left = width / 2 - 210, top = height / 2 - 145;
        graphics.fill(left, top, left + 420, top + 280, 0xE9101713);
        graphics.fill(left + 106, top + 34, left + 412, top + 240, 0xB90A100D);
        graphics.drawString(font, "NOVA FRIENDS", left + 110, top + 10, 0xFF8BE0A8, false);
        graphics.drawString(font, status == null ? "" : status, left + 110, top + 25, 0xFFB8C9BE, false);
        graphics.drawString(font, "ДРУЗЬЯ", left + 8, top + 29, 0xFF8BE0A8, false);
        graphics.drawString(font, "ГРУППЫ", left + 8, top + 177, 0xFF8BE0A8, false);
        graphics.drawString(font, selectedName.isBlank() ? "Выбери друга или группу слева" : selectedName,
                left + 114, top + 42, 0xFFFFFFFF, false);
        int y = top + 61;
        for (ChatMessage m : messages) {
            if (y > top + 225) break;
            graphics.drawString(font, (m.mine() ? "Ты: " : m.author() + ": ") + m.text(),
                    left + 114, y, m.mine() ? 0xFF8BE0A8 : 0xFFE4ECE7, false);
            y += 12;
        }
        super.render(graphics, mouseX, mouseY, partialTick);
    }

    @Override public boolean isPauseScreen() { return false; }
}
