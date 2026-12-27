package team.lineteam.hova;

import net.minecraft.client.gui.DrawContext;
import net.minecraft.client.gui.screen.Screen;
import net.minecraft.client.gui.widget.ButtonWidget;
import net.minecraft.text.Text;

public final class HovaHudStyleScreen extends Screen {
    private static final int[][] PALETTES = {
        {0xFF050907,0xFF20F05A,0xFFEAF5EC,0xFF65F58A},
        {0xFF080D18,0xFF55A7FF,0xFFEAF2FF,0xFF75BDFF},
        {0xFF160A0D,0xFFFF5577,0xFFFFEAF0,0xFFFF8AA1},
        {0xFF120B1C,0xFFB77AFF,0xFFF4EAFE,0xFFD0A2FF},
        {0xFF171208,0xFFFFC04D,0xFFFFF5DF,0xFFFFD27A},
        {0xFF071516,0xFF42D9CF,0xFFE4FFFC,0xFF67E8DE}
    };

    public HovaHudStyleScreen() { super(Text.literal("Nova HUD Style")); }

    @Override protected void init() {
        int w=300,x=(width-w)/2,y=Math.max(34,(height-270)/2);
        addDrawableChild(ButtonWidget.builder(Text.literal("Палитра: "+paletteName()),b->{applyPalette((HovaConfig.cardPreset+1)%PALETTES.length);HovaConfig.save();refresh();}).dimensions(x,y,w,22).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("Прозрачность фона: "+HovaConfig.cardBackgroundAlpha+"/255"),b->{HovaConfig.cardBackgroundAlpha=HovaConfig.cardBackgroundAlpha>=240?90:HovaConfig.cardBackgroundAlpha+30;HovaConfig.save();refresh();}).dimensions(x,y+29,w,22).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("Толщина рамки: "+HovaConfig.cardBorderWidth),b->{HovaConfig.cardBorderWidth=HovaConfig.cardBorderWidth>=5?1:HovaConfig.cardBorderWidth+1;HovaConfig.save();refresh();}).dimensions(x,y+58,w,22).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("Скругление углов: "+HovaConfig.cardCornerRadius),b->{HovaConfig.cardCornerRadius=HovaConfig.cardCornerRadius>=14?0:HovaConfig.cardCornerRadius+2;HovaConfig.save();refresh();}).dimensions(x,y+87,w,22).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("Свечение: "+(HovaConfig.cardGlow?"ВКЛ":"ВЫКЛ")),b->{HovaConfig.cardGlow=!HovaConfig.cardGlow;HovaConfig.save();refresh();}).dimensions(x,y+116,w,22).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("Цвет текста: "+colorName()),b->{HovaConfig.cardTextColor=HovaConfig.cardTextColor==0xFFEAF5EC?0xFFFFFFFF:HovaConfig.cardTextColor==0xFFFFFFFF?0xFFB8C7BD:0xFFEAF5EC;HovaConfig.save();refresh();}).dimensions(x,y+145,w,22).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("Цвет акцента: следующий"),b->{HovaConfig.cardAccentColor=nextAccent(HovaConfig.cardAccentColor);HovaConfig.save();refresh();}).dimensions(x,y+174,w,22).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("Сбросить стиль"),b->{applyPalette(0);HovaConfig.cardBackgroundAlpha=240;HovaConfig.cardBorderWidth=2;HovaConfig.cardCornerRadius=7;HovaConfig.cardGlow=true;HovaConfig.save();refresh();}).dimensions(x,y+203,w,22).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("Готово"),b->close()).dimensions(x,y+238,w,22).build());
    }

    private String paletteName(){return switch(HovaConfig.cardPreset){case 1->"ICE BLUE";case 2->"CRIMSON";case 3->"VIOLET";case 4->"GOLD";case 5->"CYAN";default->"NOVA GREEN";};}
    private String colorName(){return HovaConfig.cardTextColor==0xFFFFFFFF?"Чистый белый":HovaConfig.cardTextColor==0xFFB8C7BD?"Серебристый":"Мягкий белый";}
    private int nextAccent(int c){int[] a={0xFF65F58A,0xFF75BDFF,0xFFFF8AA1,0xFFD0A2FF,0xFFFFD27A,0xFF67E8DE};for(int i=0;i<a.length;i++)if(a[i]==c)return a[(i+1)%a.length];return a[0];}
    private void applyPalette(int index){HovaConfig.cardPreset=index;int[] p=PALETTES[index];HovaConfig.cardBackgroundColor=p[0];HovaConfig.cardBorderColor=p[1];HovaConfig.cardTextColor=p[2];HovaConfig.cardAccentColor=p[3];}
    private void refresh(){clearChildren();init();}
    @Override public void render(DrawContext c,int mx,int my,float delta){renderBackground(c,mx,my,delta);int x=(width-340)/2,y=Math.max(12,(height-315)/2);c.fill(x,y,x+340,y+315,0xEE101812);c.fill(x,y,x+340,y+3,HovaConfig.cardBorderColor);c.drawCenteredTextWithShadow(textRenderer,"NOVA • HUD APPEARANCE",width/2,y+12,HovaConfig.cardAccentColor);c.drawCenteredTextWithShadow(textRenderer,"Изменения сохраняются автоматически",width/2,y+296,0xFFB8C7BD);super.render(c,mx,my,delta);}
    @Override public boolean shouldPause(){return false;}
}