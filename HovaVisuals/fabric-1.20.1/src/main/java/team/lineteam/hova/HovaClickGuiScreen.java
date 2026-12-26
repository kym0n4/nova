package team.lineteam.hova;

import net.minecraft.client.gui.DrawContext;
import net.minecraft.client.gui.screen.Screen;
import net.minecraft.client.gui.widget.ButtonWidget;
import net.minecraft.text.Text;

/** Client-only Hova settings menu for Minecraft 1.20.1. */
public final class HovaClickGuiScreen extends Screen {
    private static final int PANEL_WIDTH = 330;
    private static final int PANEL_HEIGHT = 310;
    private int panelX;
    private int panelY;
    private String status = "Hova Visuals готов.";

    public HovaClickGuiScreen() {
        super(Text.literal("Hova Visuals"));
    }

    @Override
    protected void init() {
        panelX = (width - PANEL_WIDTH) / 2;
        panelY = (height - PANEL_HEIGHT) / 2;
        int x = panelX + 18;
        int w = PANEL_WIDTH - 36;
        int y = panelY + 58;

        addDrawableChild(ButtonWidget.builder(Text.literal("FPS: Сбалансированный"), b -> apply(FpsBoostController.Preset.BALANCED))
            .dimensions(x, y, w, 20).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("FPS: Производительность"), b -> apply(FpsBoostController.Preset.PERFORMANCE))
            .dimensions(x, y + 25, w, 20).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("FPS: Слабый ПК"), b -> apply(FpsBoostController.Preset.POTATO))
            .dimensions(x, y + 50, w, 20).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("Восстановить графику"), b -> {
            FpsBoostController.disableAndRestore();
            status = "Previous graphics settings restored.";
        }).dimensions(x, y + 75, w, 20).build());

        addDrawableChild(ButtonWidget.builder(hudLabel("FPS"), b -> {
            HovaHud.showFps = !HovaHud.showFps;
            status = hudStatus("FPS");
            HovaConfig.save();
            refresh();
        }).dimensions(x, y + 108, w, 20).build());
        addDrawableChild(ButtonWidget.builder(hudLabel("Пинг"), b -> {
            HovaHud.showPing = !HovaHud.showPing;
            status = hudStatus("Ping");
            HovaConfig.save();
            refresh();
        }).dimensions(x, y + 133, w, 20).build());
        addDrawableChild(ButtonWidget.builder(hudLabel("Координаты"), b -> {
            HovaHud.showCoordinates = !HovaHud.showCoordinates;
            status = hudStatus("Coordinates");
            HovaConfig.save();
            refresh();
        }).dimensions(x, y + 158, w, 20).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("Закрыть"), b -> close())
            .dimensions(x, y + 191, w, 20).build());
    }

    private Text hudLabel(String name) {
        boolean enabled = switch (name) {
            case "FPS" -> HovaHud.showFps;
            case "Ping", "Пинг" -> HovaHud.showPing;
            default -> HovaHud.showCoordinates;
        };
        return Text.literal(name + " HUD: " + (enabled ? "ON" : "OFF"));
    }

    private String hudStatus(String name) {
        return name + " HUD " + (switch (name) {
            case "FPS" -> HovaHud.showFps;
            case "Ping" -> HovaHud.showPing;
            default -> HovaHud.showCoordinates;
        } ? "enabled." : "disabled.");
    }

    private void refresh() {
        clearChildren();
        init();
    }

    private void apply(FpsBoostController.Preset preset) {
        FpsBoostController.apply(preset);
        status = "Applied " + preset.name().replace('_', ' ').toLowerCase() + " preset.";
    }

    @Override
    public void render(DrawContext context, int mouseX, int mouseY, float delta) {
        renderBackground(context);
        context.fill(panelX, panelY, panelX + PANEL_WIDTH, panelY + PANEL_HEIGHT, 0xF018201B);
        context.fill(panelX, panelY, panelX + PANEL_WIDTH, panelY + 3, 0xFF72E6A1);
        context.drawTextWithShadow(textRenderer, "HOVA VISUALS", panelX + 18, panelY + 16, 0xFF72E6A1);
        context.drawTextWithShadow(textRenderer, "ВИЗУАЛЫ  /  ПРОИЗВОДИТЕЛЬНОСТЬ", panelX + 18, panelY + 34, 0xFFB8C7BD);
        super.render(context, mouseX, mouseY, delta);
        context.drawCenteredTextWithShadow(textRenderer, Text.literal(status), width / 2, panelY + PANEL_HEIGHT - 17, 0xFFD4E3D9);
    }

    @Override
    public boolean shouldPause() {
        return false;
    }
}
