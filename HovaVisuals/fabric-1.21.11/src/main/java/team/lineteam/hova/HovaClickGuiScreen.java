package team.lineteam.hova;

import net.minecraft.client.gui.DrawContext;
import net.minecraft.client.gui.screen.Screen;
import net.minecraft.client.gui.widget.ButtonWidget;
import net.minecraft.text.Text;

public final class HovaClickGuiScreen extends Screen {
    private static final int PANEL_WIDTH = 350, PANEL_HEIGHT = 720;
    private int panelX, panelY;
    private String status = "Hova Visuals готов.";

    public HovaClickGuiScreen() { super(Text.literal("Hova Visuals")); }

    @Override protected void init() {
        panelX = (width - PANEL_WIDTH) / 2;
        panelY = Math.max(0, (height - PANEL_HEIGHT) / 2);
        int x = panelX + 18, w = PANEL_WIDTH - 36, y = panelY + 58;
        addDrawableChild(ButtonWidget.builder(Text.literal("FPS: Сбалансированный"), b -> apply(FpsBoostController.Preset.BALANCED)).dimensions(x,y,w,20).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("FPS: Производительность"), b -> apply(FpsBoostController.Preset.PERFORMANCE)).dimensions(x,y+25,w,20).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("FPS: Слабый ПК"), b -> apply(FpsBoostController.Preset.POTATO)).dimensions(x,y+50,w,20).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("Восстановить графику"), b -> { FpsBoostController.disableAndRestore(); status="Настройки графики восстановлены."; }).dimensions(x,y+75,w,20).build());

        addToggle(x,y+108,w,"FPS HUD",HovaHud.showFps,() -> HovaHud.showFps=!HovaHud.showFps);
        addToggle(x,y+133,w,"Ping HUD",HovaHud.showPing,() -> HovaHud.showPing=!HovaHud.showPing);
        addToggle(x,y+158,w,"Координаты",HovaHud.showCoordinates,() -> HovaHud.showCoordinates=!HovaHud.showCoordinates);
        addToggle(x,y+183,w,"Armor HUD",HovaHud.showArmorHud,() -> HovaHud.showArmorHud=!HovaHud.showArmorHud);
        addToggle(x,y+208,w,"Target HUD",HovaHud.showTargetHud,() -> HovaHud.showTargetHud=!HovaHud.showTargetHud);
        addToggle(x,y+233,w,"Potion HUD",HovaHud.showPotionHud,() -> HovaHud.showPotionHud=!HovaHud.showPotionHud);
        addToggle(x,y+258,w,"Totem Counter",HovaHud.showTotemCounter,() -> HovaHud.showTotemCounter=!HovaHud.showTotemCounter);
        addToggle(x,y+283,w,"Игровые часы",HovaHud.showWorldClock,() -> HovaHud.showWorldClock=!HovaHud.showWorldClock);
        addToggle(x,y+308,w,"Здоровье",HovaHud.showHealth,() -> HovaHud.showHealth=!HovaHud.showHealth);
        addToggle(x,y+333,w,"Голод",HovaHud.showHunger,() -> HovaHud.showHunger=!HovaHud.showHunger);
        addToggle(x,y+358,w,"Скорость",HovaHud.showSpeed,() -> HovaHud.showSpeed=!HovaHud.showSpeed);
        addToggle(x,y+383,w,"Направление",HovaHud.showDirection,() -> HovaHud.showDirection=!HovaHud.showDirection);
        addToggle(x,y+408,w,"NEAR (игроки рядом)",HovaHud.showNear,() -> HovaHud.showNear=!HovaHud.showNear);
        addToggle(x,y+433,w,"Биом",HovaHud.showBiome,() -> HovaHud.showBiome=!HovaHud.showBiome);
        addToggle(x,y+458,w,"Измерение",HovaHud.showDimension,() -> HovaHud.showDimension=!HovaHud.showDimension);
        addToggle(x,y+483,w,"Уровень и XP",HovaHud.showExperience,() -> HovaHud.showExperience=!HovaHud.showExperience);
        addToggle(x,y+508,w,"Предмет в руке",HovaHud.showHeldItem,() -> HovaHud.showHeldItem=!HovaHud.showHeldItem);
        addToggle(x,y+533,w,"Keystrokes HUD",HovaHud.showKeystrokes,() -> HovaHud.showKeystrokes=!HovaHud.showKeystrokes);
        addToggle(x,y+558,w,"Compass HUD",HovaHud.showCompass,() -> HovaHud.showCompass=!HovaHud.showCompass);
        addToggle(x,y+583,w,"CPS Counter",HovaHud.showCps,() -> HovaHud.showCps=!HovaHud.showCps);
        addDrawableChild(ButtonWidget.builder(Text.literal("Закрыть"), b -> close()).dimensions(x,y+625,w,20).build());
    }

    private void addToggle(int x, int y, int width, String label, boolean enabled, Runnable toggle) {
        addDrawableChild(ButtonWidget.builder(toggleLabel(label, enabled), b -> {
            toggle.run();
            status = label + (getToggleState(label) ? " включён." : " выключен.");
            HovaConfig.save();
            refresh();
        }).dimensions(x,y,width,20).build());
    }

    private boolean getToggleState(String label) {
        return switch (label) {
            case "FPS HUD" -> HovaHud.showFps;
            case "Ping HUD" -> HovaHud.showPing;
            case "Координаты" -> HovaHud.showCoordinates;
            case "Armor HUD" -> HovaHud.showArmorHud;
            case "Target HUD" -> HovaHud.showTargetHud;
            case "Potion HUD" -> HovaHud.showPotionHud;
            case "Totem Counter" -> HovaHud.showTotemCounter;
            case "Игровые часы" -> HovaHud.showWorldClock;
            case "Здоровье" -> HovaHud.showHealth;
            case "Голод" -> HovaHud.showHunger;
            case "Скорость" -> HovaHud.showSpeed;
            case "Направление" -> HovaHud.showDirection;
            case "NEAR (игроки рядом)" -> HovaHud.showNear;
            case "Биом" -> HovaHud.showBiome;
            case "Измерение" -> HovaHud.showDimension;
            case "Уровень и XP" -> HovaHud.showExperience;
            case "Keystrokes HUD" -> HovaHud.showKeystrokes;
            case "Compass HUD" -> HovaHud.showCompass;
            case "CPS Counter" -> HovaHud.showCps;
            default -> HovaHud.showHeldItem;
        };
    }

    private Text toggleLabel(String label, boolean enabled) {
        return Text.literal(label + ": " + (enabled ? "ВКЛ" : "ВЫКЛ"));
    }

    private void refresh() { clearChildren(); init(); }
    private void apply(FpsBoostController.Preset preset) {
        FpsBoostController.apply(preset);
        status="Профиль применён: "+preset.name().replace('_',' ').toLowerCase();
    }

    @Override public void render(DrawContext context, int mouseX, int mouseY, float delta) {
        renderBackground(context, mouseX, mouseY, delta);
        context.fill(panelX,panelY,panelX+PANEL_WIDTH,panelY+PANEL_HEIGHT,0xF018201B);
        context.fill(panelX,panelY,panelX+PANEL_WIDTH,panelY+3,0xFF72E6A1);
        context.drawTextWithShadow(textRenderer,"HOVA VISUALS",panelX+18,panelY+16,0xFF72E6A1);
        context.drawTextWithShadow(textRenderer,"ВИЗУАЛЫ / HUD / PERFORMANCE",panelX+18,panelY+34,0xFFB8C7BD);
        super.render(context,mouseX,mouseY,delta);
        context.drawCenteredTextWithShadow(textRenderer,Text.literal(status),width/2,panelY+PANEL_HEIGHT-17,0xFFD4E3D9);
    }

    @Override public boolean shouldPause() { return false; }
}
