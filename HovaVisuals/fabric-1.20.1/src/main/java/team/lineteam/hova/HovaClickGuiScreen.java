package team.lineteam.hova;

import net.minecraft.client.gui.DrawContext;
import net.minecraft.client.gui.screen.Screen;
import net.minecraft.client.gui.widget.ButtonWidget;
import net.minecraft.text.Text;

/**
 * Lightweight, client-only Hova settings menu for Minecraft 1.20.1.
 */
public final class HovaClickGuiScreen extends Screen {
    private static final int PANEL_WIDTH = 300;
    private static final int PANEL_HEIGHT = 238;
    private int panelX;
    private int panelY;
    private String status = "Choose a visual or performance preset.";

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

        addDrawableChild(ButtonWidget.builder(Text.literal("Balanced FPS"), b -> apply(FpsBoostController.Preset.BALANCED))
            .dimensions(x, y, w, 20).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("Performance FPS"), b -> apply(FpsBoostController.Preset.PERFORMANCE))
            .dimensions(x, y + 27, w, 20).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("Potato PC FPS"), b -> apply(FpsBoostController.Preset.POTATO))
            .dimensions(x, y + 54, w, 20).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("Restore graphics"), b -> {
            FpsBoostController.disableAndRestore();
            status = "Your previous graphics settings were restored.";
        }).dimensions(x, y + 81, w, 20).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("Close"), b -> close())
            .dimensions(x, y + 115, w, 20).build());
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
        context.drawTextWithShadow(textRenderer, "CLIENT SETTINGS  /  1.20.1", panelX + 18, panelY + 34, 0xFFB8C7BD);
        super.render(context, mouseX, mouseY, delta);
        context.drawCenteredTextWithShadow(textRenderer, Text.literal(status), width / 2, panelY + PANEL_HEIGHT - 17, 0xFFD4E3D9);
    }

    @Override
    public boolean shouldPause() {
        return false;
    }
}
