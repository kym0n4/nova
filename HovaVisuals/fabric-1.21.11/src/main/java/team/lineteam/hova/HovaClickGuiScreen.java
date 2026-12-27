package team.lineteam.hova;

import net.minecraft.client.gui.DrawContext;
import net.minecraft.client.gui.screen.Screen;
import net.minecraft.client.gui.widget.ButtonWidget;
import net.minecraft.text.Text;
import java.util.ArrayList;
import java.util.List;
import java.util.function.Supplier;

public final class HovaClickGuiScreen extends Screen {
    private static final int PANEL_WIDTH = 390;
    private static final int ROW_HEIGHT = 23;
    private static final int PAGE_SIZE = 11;
    private int panelX, panelY, page = 0;
    private boolean combatTab = false;
    private String status = "Кнопка меню настраивается в визуалах";
    private final long openedAt = System.currentTimeMillis();

    private record ToggleEntry(String label, Supplier<Boolean> enabled, Runnable toggle) {}

    public HovaClickGuiScreen() { super(Text.literal("Hova Visuals")); }

    private List<ToggleEntry> visualEntries() {
        List<ToggleEntry> list = new ArrayList<>();
        add(list,"Анимация инвентаря",()->HovaConfig.animateInventory,()->HovaConfig.animateInventory=!HovaConfig.animateInventory);
        add(list,"Анимация сундуков и контейнеров",()->HovaConfig.animateContainers,()->HovaConfig.animateContainers=!HovaConfig.animateContainers);
        add(list,"Анимация меню Hova",()->HovaConfig.animateClickGui,()->HovaConfig.animateClickGui=!HovaConfig.animateClickGui);
        add(list,"FPS Boost",()->HovaConfig.fpsBoost,()->HovaConfig.fpsBoost=!HovaConfig.fpsBoost);
        add(list,"FPS",()->HovaHud.showFps,()->HovaHud.showFps=!HovaHud.showFps);
        add(list,"Ping",()->HovaHud.showPing,()->HovaHud.showPing=!HovaHud.showPing);
        add(list,"Координаты",()->HovaHud.showCoordinates,()->HovaHud.showCoordinates=!HovaHud.showCoordinates);
        add(list,"Игровые часы",()->HovaHud.showWorldClock,()->HovaHud.showWorldClock=!HovaHud.showWorldClock);
        add(list,"Здоровье",()->HovaHud.showHealth,()->HovaHud.showHealth=!HovaHud.showHealth);
        add(list,"Голод",()->HovaHud.showHunger,()->HovaHud.showHunger=!HovaHud.showHunger);
        add(list,"Скорость",()->HovaHud.showSpeed,()->HovaHud.showSpeed=!HovaHud.showSpeed);
        add(list,"Направление",()->HovaHud.showDirection,()->HovaHud.showDirection=!HovaHud.showDirection);
        add(list,"Биом",()->HovaHud.showBiome,()->HovaHud.showBiome=!HovaHud.showBiome);
        add(list,"Измерение",()->HovaHud.showDimension,()->HovaHud.showDimension=!HovaHud.showDimension);
        add(list,"Уровень и XP",()->HovaHud.showExperience,()->HovaHud.showExperience=!HovaHud.showExperience);
        add(list,"Предмет в руке",()->HovaHud.showHeldItem,()->HovaHud.showHeldItem=!HovaHud.showHeldItem);
        add(list,"Компас",()->HovaHud.showCompass,()->HovaHud.showCompass=!HovaHud.showCompass);
        add(list,"Yaw / Pitch",()->HovaHud.showYawPitch,()->HovaHud.showYawPitch=!HovaHud.showYawPitch);
        add(list,"Координаты чанка",()->HovaHud.showChunkCoords,()->HovaHud.showChunkCoords=!HovaHud.showChunkCoords);
        add(list,"Игровой день",()->HovaHud.showDayCount,()->HovaHud.showDayCount=!HovaHud.showDayCount);
        add(list,"Фаза луны",()->HovaHud.showMoonPhase,()->HovaHud.showMoonPhase=!HovaHud.showMoonPhase);
        add(list,"Погода",()->HovaHud.showWeather,()->HovaHud.showWeather=!HovaHud.showWeather);
        add(list,"Уровень света",()->HovaHud.showLightLevel,()->HovaHud.showLightLevel=!HovaHud.showLightLevel);
        add(list,"Свет неба",()->HovaHud.showSkyLight,()->HovaHud.showSkyLight=!HovaHud.showSkyLight);
        add(list,"Свет блоков",()->HovaHud.showBlockLight,()->HovaHud.showBlockLight=!HovaHud.showBlockLight);
        add(list,"Блок под прицелом",()->HovaHud.showTargetBlock,()->HovaHud.showTargetBlock=!HovaHud.showTargetBlock);
        add(list,"Дистанция до цели",()->HovaHud.showTargetDistance,()->HovaHud.showTargetDistance=!HovaHud.showTargetDistance);
        add(list,"Вторая рука",()->HovaHud.showOffhand,()->HovaHud.showOffhand=!HovaHud.showOffhand);
        add(list,"Слот хотбара",()->HovaHud.showHotbarSlot,()->HovaHud.showHotbarSlot=!HovaHud.showHotbarSlot);
        add(list,"Пустые слоты",()->HovaHud.showEmptySlots,()->HovaHud.showEmptySlots=!HovaHud.showEmptySlots);
        add(list,"Средняя прочность брони",()->HovaHud.showArmorAverage,()->HovaHud.showArmorAverage=!HovaHud.showArmorAverage);
        add(list,"Количество эффектов",()->HovaHud.showEffectCount,()->HovaHud.showEffectCount=!HovaHud.showEffectCount);
        add(list,"Сущности рядом",()->HovaHud.showNearbyEntities,()->HovaHud.showNearbyEntities=!HovaHud.showNearbyEntities);
        add(list,"Мобы рядом",()->HovaHud.showNearbyMobs,()->HovaHud.showNearbyMobs=!HovaHud.showNearbyMobs);
        add(list,"Выброшенные предметы",()->HovaHud.showDroppedItems,()->HovaHud.showDroppedItems=!HovaHud.showDroppedItems);
        add(list,"Температура биома",()->HovaHud.showBiomeTemp,()->HovaHud.showBiomeTemp=!HovaHud.showBiomeTemp);
        add(list,"Блок под ногами",()->HovaHud.showBlockBelow,()->HovaHud.showBlockBelow=!HovaHud.showBlockBelow);
        add(list,"Мини-меч",()->HovaHud.showMiniSword,()->HovaHud.showMiniSword=!HovaHud.showMiniSword);
        add(list,"Мини-щит",()->HovaHud.showMiniShield,()->HovaHud.showMiniShield=!HovaHud.showMiniShield);
        add(list,"Мини-лук",()->HovaHud.showMiniBow,()->HovaHud.showMiniBow=!HovaHud.showMiniBow);
        add(list,"Мини-арбалет",()->HovaHud.showMiniCrossbow,()->HovaHud.showMiniCrossbow=!HovaHud.showMiniCrossbow);
        add(list,"Мини-трезубец",()->HovaHud.showMiniTrident,()->HovaHud.showMiniTrident=!HovaHud.showMiniTrident);
        add(list,"Мини-тотем",()->HovaHud.showMiniTotem,()->HovaHud.showMiniTotem=!HovaHud.showMiniTotem);
        add(list,"Мини-зелье",()->HovaHud.showMiniPotion,()->HovaHud.showMiniPotion=!HovaHud.showMiniPotion);
        add(list,"Золотое яблоко",()->HovaHud.showMiniGoldenApple,()->HovaHud.showMiniGoldenApple=!HovaHud.showMiniGoldenApple);
        add(list,"Эндер-жемчуг",()->HovaHud.showMiniPearl,()->HovaHud.showMiniPearl=!HovaHud.showMiniPearl);
        add(list,"Часы",()->HovaHud.showMiniClock,()->HovaHud.showMiniClock=!HovaHud.showMiniClock);
        add(list,"Компас-предмет",()->HovaHud.showMiniCompass,()->HovaHud.showMiniCompass=!HovaHud.showMiniCompass);
        add(list,"Элитры",()->HovaHud.showMiniElytra,()->HovaHud.showMiniElytra=!HovaHud.showMiniElytra);
        add(list,"Статус полёта",()->HovaHud.showFlightStatus,()->HovaHud.showFlightStatus=!HovaHud.showFlightStatus);
        add(list,"Название предмета над хотбаром",()->HovaHud.showHotbarItemName,()->HovaHud.showHotbarItemName=!HovaHud.showHotbarItemName);
        return list;
    }

    private List<ToggleEntry> combatEntries() {
        List<ToggleEntry> list = new ArrayList<>();
        add(list,"Target HUD",()->HovaHud.showTargetHud,()->HovaHud.showTargetHud=!HovaHud.showTargetHud);
        add(list,"Armor HUD",()->HovaHud.showArmorHud,()->HovaHud.showArmorHud=!HovaHud.showArmorHud);
        add(list,"Potion HUD",()->HovaHud.showPotionHud,()->HovaHud.showPotionHud=!HovaHud.showPotionHud);
        add(list,"Totem Counter",()->HovaHud.showTotemCounter,()->HovaHud.showTotemCounter=!HovaHud.showTotemCounter);
        add(list,"Keystrokes",()->HovaHud.showKeystrokes,()->HovaHud.showKeystrokes=!HovaHud.showKeystrokes);
        add(list,"CPS Counter",()->HovaHud.showCps,()->HovaHud.showCps=!HovaHud.showCps);
        add(list,"Прочность предмета",()->HovaHud.showHeldDurabilityBar,()->HovaHud.showHeldDurabilityBar=!HovaHud.showHeldDurabilityBar);
        add(list,"Прочность брони",()->HovaHud.showArmorDurabilityBars,()->HovaHud.showArmorDurabilityBars=!HovaHud.showArmorDurabilityBars);
        add(list,"Метка зачарования",()->HovaHud.showEnchantMarker,()->HovaHud.showEnchantMarker=!HovaHud.showEnchantMarker);
        add(list,"Сокращения эффектов",()->HovaHud.showEffectIcons,()->HovaHud.showEffectIcons=!HovaHud.showEffectIcons);
        add(list,"Прогресс использования",()->HovaHud.showUseProgress,()->HovaHud.showUseProgress=!HovaHud.showUseProgress);
        add(list,"Иконка второй руки",()->HovaHud.showOffhandIcon,()->HovaHud.showOffhandIcon=!HovaHud.showOffhandIcon);
        return list;
    }

    private void add(List<ToggleEntry> list,String label,Supplier<Boolean> enabled,Runnable toggle) {
        list.add(new ToggleEntry(label,enabled,toggle));
    }

    @Override protected void init() {
        panelX = (width - PANEL_WIDTH) / 2;
        panelY = Math.max(8, (height - 530) / 2);
        int x = panelX + 14, w = PANEL_WIDTH - 28;
        addDrawableChild(ButtonWidget.builder(Text.literal(combatTab ? "Визуальные" : "[ Визуальные ]"), b -> { combatTab=false; page=0; refresh(); }).dimensions(x,panelY+48, w/2-3,20).build());
        addDrawableChild(ButtonWidget.builder(Text.literal(combatTab ? "[ Помощь в бою ]" : "Помощь в бою"), b -> { combatTab=true; page=0; refresh(); }).dimensions(x+w/2+3,panelY+48,w/2-3,20).build());
        List<ToggleEntry> entries = combatTab ? combatEntries() : visualEntries();
        int pages = Math.max(1,(entries.size()+PAGE_SIZE-1)/PAGE_SIZE);
        page = Math.min(page,pages-1);
        int start = page*PAGE_SIZE;
        for (int i=0;i<PAGE_SIZE && start+i<entries.size();i++) {
            ToggleEntry e=entries.get(start+i);
            addDrawableChild(ButtonWidget.builder(toggleText(e),b -> { e.toggle().run(); HovaConfig.save(); status=e.label()+(e.enabled().get()?" — ВКЛ":" — ВЫКЛ"); refresh(); })
                .dimensions(x,panelY+76+i*ROW_HEIGHT,w,20).build());
        }
        int navY=panelY+76+PAGE_SIZE*ROW_HEIGHT+4;
        addDrawableChild(ButtonWidget.builder(Text.literal("←"),b->{page=Math.max(0,page-1);refresh();}).dimensions(x,navY,45,20).build());
        addDrawableChild(ButtonWidget.builder(Text.literal((page+1)+" / "+pages),b->{}).dimensions(x+50,navY,w-100,20).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("→"),b->{page=Math.min(pages-1,page+1);refresh();}).dimensions(x+w-45,navY,45,20).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("Закрыть"),b->close()).dimensions(x,panelY+navY-panelY+31,w,20).build());
        if (!combatTab) {
            addDrawableChild(ButtonWidget.builder(Text.literal("Редактор: FPS / Ping / XYZ — "+positionName(HovaConfig.statusCardPosition)),b->{HovaConfig.statusCardPosition=(HovaConfig.statusCardPosition+1)%4;HovaConfig.save();refresh();}).dimensions(x,panelY+navY-panelY+58,w,20).build());
            addDrawableChild(ButtonWidget.builder(Text.literal("Редактор: Игроки рядом — "+positionName(HovaConfig.nearbyCardPosition)),b->{HovaConfig.nearbyCardPosition=(HovaConfig.nearbyCardPosition+1)%4;HovaConfig.save();refresh();}).dimensions(x,panelY+navY-panelY+82,w,20).build());
            addDrawableChild(ButtonWidget.builder(Text.literal("Редактор: Target / HP — "+positionName(HovaConfig.targetCardPosition)),b->{HovaConfig.targetCardPosition=(HovaConfig.targetCardPosition+1)%4;HovaConfig.save();refresh();}).dimensions(x,panelY+navY-panelY+106,w,20).build());
            addDrawableChild(ButtonWidget.builder(Text.literal("Редактор: Прочность — "+positionName(HovaConfig.armorCardPosition)),b->{HovaConfig.armorCardPosition=(HovaConfig.armorCardPosition+1)%4;HovaConfig.save();refresh();}).dimensions(x,panelY+navY-panelY+130,w,20).build());
        } else {
            addDrawableChild(ButtonWidget.builder(Text.literal("FPS: Сбалансированный"),b->apply(FpsBoostController.Preset.BALANCED)).dimensions(x,panelY+navY-panelY+58,w,20).build());
        }
    }

    private String positionName(int p) { return switch(p) { case 1 -> "слева снизу"; case 2 -> "справа снизу"; case 3 -> "по центру снизу"; default -> "слева сверху"; }; }
    private Text toggleText(ToggleEntry e) { return Text.literal(e.label()+": "+(e.enabled().get()?"ВКЛ":"ВЫКЛ")); }
    private void refresh() { clearChildren(); init(); }
    private void apply(FpsBoostController.Preset preset) { HovaConfig.fpsBoost=true; HovaConfig.save(); FpsBoostController.apply(preset); status="Профиль производительности применён."; }
    @Override public void render(DrawContext context,int mouseX,int mouseY,float delta) {
        renderBackground(context,mouseX,mouseY,delta);
        boolean animate = HovaConfig.animateClickGui;
        float progress = animate ? Math.min(1.0f, Math.max(0.0f, (System.currentTimeMillis()-openedAt)/180.0f)) : 1.0f;
        float eased = 1.0f-(float)Math.pow(1.0f-progress,3.0);
        context.getMatrices().pushMatrix();
        context.getMatrices().translate(width/2.0f, height/2.0f + (1.0f-eased)*12.0f);
        context.getMatrices().scale(0.96f+0.04f*eased,0.96f+0.04f*eased);
        context.getMatrices().translate(-width/2.0f,-height/2.0f);
        int bottom=Math.min(height-8,panelY+530);
        context.fill(panelX,panelY,panelX+PANEL_WIDTH,bottom,0xF018201B);
        context.fill(panelX,panelY,panelX+PANEL_WIDTH,panelY+3,0xFF72E6A1);
        context.drawTextWithShadow(textRenderer,"HOVA VISUALS",panelX+14,panelY+14,0xFF72E6A1);
        context.drawTextWithShadow(textRenderer,"Кнопка открытия настраивается в NovaLauncher",panelX+14,panelY+30,0xFFB8C7BD);
        super.render(context,mouseX,mouseY,delta);
        context.drawCenteredTextWithShadow(textRenderer,Text.literal(status),width/2,Math.min(height-15,panelY+510),0xFFD4E3D9);
        context.getMatrices().popMatrix();
    }
    @Override public boolean shouldPause() { return false; }
}
