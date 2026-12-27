package team.lineteam.hova;

import net.minecraft.client.gui.DrawContext;
import net.minecraft.client.gui.screen.Screen;
import net.minecraft.client.gui.widget.ButtonWidget;
import net.minecraft.text.Text;

public final class HovaClickGuiScreen extends Screen {
    private static final int PANEL_WIDTH = 330, PANEL_HEIGHT = 340;
    private int panelX, panelY;
    private String status = "Hova Visuals готов.";

    public HovaClickGuiScreen() { super(Text.literal("Hova Visuals")); }

    @Override protected void init() {
        panelX = (width - PANEL_WIDTH) / 2;
        panelY = (height - PANEL_HEIGHT) / 2;
        int x = panelX + 18, w = PANEL_WIDTH - 36, y = panelY + 58;
        addDrawableChild(ButtonWidget.builder(Text.literal("FPS: Сбалансированный"), b -> apply(FpsBoostController.Preset.BALANCED)).dimensions(x,y,w,20).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("FPS: Производительность"), b -> apply(FpsBoostController.Preset.PERFORMANCE)).dimensions(x,y+25,w,20).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("FPS: Слабый ПК"), b -> apply(FpsBoostController.Preset.POTATO)).dimensions(x,y+50,w,20).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("Восстановить графику"), b -> { FpsBoostController.disableAndRestore(); status="Настройки графики восстановлены."; }).dimensions(x,y+75,w,20).build());
        addDrawableChild(ButtonWidget.builder(hudLabel("FPS"), b -> { HovaHud.showFps=!HovaHud.showFps; status=hudStatus("FPS"); HovaConfig.save(); refresh(); }).dimensions(x,y+108,w,20).build());
        addDrawableChild(ButtonWidget.builder(hudLabel("Пинг"), b -> { HovaHud.showPing=!HovaHud.showPing; status=hudStatus("Ping"); HovaConfig.save(); refresh(); }).dimensions(x,y+133,w,20).build());
        addDrawableChild(ButtonWidget.builder(hudLabel("Координаты"), b -> { HovaHud.showCoordinates=!HovaHud.showCoordinates; status=hudStatus("Coordinates"); HovaConfig.save(); refresh(); }).dimensions(x,y+158,w,20).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("Armor HUD: " + (HovaHud.showArmorHud ? "ВКЛ" : "ВЫКЛ")), b -> { HovaHud.showArmorHud=!HovaHud.showArmorHud; status="Armor HUD " + (HovaHud.showArmorHud ? "включён." : "выключен."); HovaConfig.save(); refresh(); }).dimensions(x,y+183,w,20).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("Target HUD: " + (HovaHud.showTargetHud ? "ВКЛ" : "ВЫКЛ")), b -> { HovaHud.showTargetHud=!HovaHud.showTargetHud; status="Target HUD " + (HovaHud.showTargetHud ? "включён." : "выключен."); HovaConfig.save(); refresh(); }).dimensions(x,y+208,w,20).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("Закрыть"), b -> close()).dimensions(x,y+238,w,20).build());
    }
    private Text hudLabel(String name) {
        boolean enabled = switch(name) { case "FPS" -> HovaHud.showFps; case "Ping", "Пинг" -> HovaHud.showPing; default -> HovaHud.showCoordinates; };
        return Text.literal(name + ": " + (enabled ? "ВКЛ" : "ВЫКЛ"));
    }
    private String hudStatus(String name) {
        boolean enabled = switch(name) { case "FPS" -> HovaHud.showFps; case "Ping" -> HovaHud.showPing; default -> HovaHud.showCoordinates; };
        return name + (enabled ? " включён." : " выключен.");
    }
    private void refresh() { clearChildren(); init(); }
    private void apply(FpsBoostController.Preset preset) { FpsBoostController.apply(preset); status="Профиль применён: "+preset.name().replace('_',' ').toLowerCase(); }
    @Override public void render(DrawContext context, int mouseX, int mouseY, float delta) {
        renderBackground(context, mouseX, mouseY, delta);
        context.fill(panelX,panelY,panelX+PANEL_WIDTH,panelY+PANEL_HEIGHT,0xF018201B);
        context.fill(panelX,panelY,panelX+PANEL_WIDTH,panelY+3,0xFF72E6A1);
        context.drawTextWithShadow(textRenderer,"HOVA VISUALS",panelX+18,panelY+16,0xFF72E6A1);
        context.drawTextWithShadow(textRenderer,"ВИЗУАЛЫ / ПРОИЗВОДИТЕЛЬНОСТЬ",panelX+18,panelY+34,0xFFB8C7BD);
        super.render(context,mouseX,mouseY,delta);
        context.drawCenteredTextWithShadow(textRenderer,Text.literal(status),width/2,panelY+PANEL_HEIGHT-17,0xFFD4E3D9);
    }
    @Override public boolean shouldPause() { return false; }
}
