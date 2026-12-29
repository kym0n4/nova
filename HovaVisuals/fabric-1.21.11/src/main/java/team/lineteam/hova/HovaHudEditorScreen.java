package team.lineteam.hova;

import net.minecraft.client.gui.Click;
import net.minecraft.client.gui.DrawContext;
import net.minecraft.client.gui.screen.Screen;
import net.minecraft.client.input.KeyInput;
import net.minecraft.text.Text;

/** In-game drag editor. Disabled HUD elements are intentionally omitted. */
public final class HovaHudEditorScreen extends Screen {
    private int selected=-1, dragX, dragY;
    private boolean dragging;
    private final int[] widths={286,286,196,286,92,92,110,220,82,100};
    private final int[] heights={34,184,44,48,70,88,84,150,60,24};
    private final String[] labels={"FPS / PING / XYZ","PLAYERS NEARBY","TARGET / HP","ARMOR","CPS","KEYSTROKES","EFFECTS","EXTRA HUD","ARMOR BARS","ITEM DURABILITY"};
    public HovaHudEditorScreen(){super(Text.literal("Nova HUD Editor"));}
    private boolean enabled(int i){return switch(i){
        case 0 -> HovaHud.showFps || HovaHud.showPing || HovaHud.showCoordinates;
        case 1 -> HovaHud.showNear;
        case 2 -> HovaHud.showTargetHud;
        case 3 -> HovaHud.showArmorHud;
        case 4 -> HovaHud.showCps;
        case 5 -> HovaHud.showKeystrokes || HovaHud.showCompass;
        case 6 -> HovaHud.showEffectIcons || HovaHud.showPotionHud;
        case 7 -> HovaHud.showYawPitch || HovaHud.showChunkCoords || HovaHud.showDayCount || HovaHud.showMoonPhase || HovaHud.showWeather || HovaHud.showLightLevel || HovaHud.showSkyLight || HovaHud.showBlockLight || HovaHud.showTargetBlock || HovaHud.showTargetDistance || HovaHud.showOffhand || HovaHud.showHotbarSlot || HovaHud.showEmptySlots || HovaHud.showArmorAverage || HovaHud.showEffectCount || HovaHud.showNearbyEntities || HovaHud.showNearbyMobs || HovaHud.showDroppedItems || HovaHud.showBiomeTemp || HovaHud.showBlockBelow;
        case 8 -> HovaHud.showArmorDurabilityBars;
        case 9 -> HovaHud.showHeldDurabilityBar;
        default -> false;
    };}
    private int getX(int i){int v=switch(i){
        case 0->HovaConfig.statusCardX;case 1->HovaConfig.nearbyCardX;case 2->HovaConfig.targetCardX;
        case 3->HovaConfig.armorCardX;case 4->HovaConfig.cpsCardX;case 5->HovaConfig.keysCardX;case 6->HovaConfig.effectCardX;case 7->HovaConfig.extrasCardX;case 8->HovaConfig.armorBarsCardX;default->HovaConfig.itemDurabilityCardX;
    };if(v>=0)return Math.min(width-widths[i],Math.round(v*width/1920f));return switch(i){case 0,1->8;case 2->(width-widths[i])/2;default->width-widths[i]-8;};}
    private int getY(int i){int v=switch(i){
        case 0->HovaConfig.statusCardY;case 1->HovaConfig.nearbyCardY;case 2->HovaConfig.targetCardY;
        case 3->HovaConfig.armorCardY;case 4->HovaConfig.cpsCardY;case 5->HovaConfig.keysCardY;case 6->HovaConfig.effectCardY;case 7->HovaConfig.extrasCardY;case 8->HovaConfig.armorBarsCardY;default->HovaConfig.itemDurabilityCardY;
    };if(v>=0)return Math.min(height-heights[i],Math.round(v*height/1080f));return switch(i){case 0->8;case 1->height-heights[i]-8;case 2->height-heights[i]-48;default->height-heights[i]-8;};}
    private void setPos(int i,int x,int y){int fx=Math.round(x*1920f/Math.max(1,width)),fy=Math.round(y*1080f/Math.max(1,height));switch(i){
        case 0->{HovaConfig.statusCardX=fx;HovaConfig.statusCardY=fy;}
        case 1->{HovaConfig.nearbyCardX=fx;HovaConfig.nearbyCardY=fy;}
        case 2->{HovaConfig.targetCardX=fx;HovaConfig.targetCardY=fy;}
        case 3->{HovaConfig.armorCardX=fx;HovaConfig.armorCardY=fy;}
        case 4->{HovaConfig.cpsCardX=fx;HovaConfig.cpsCardY=fy;}
        case 5->{HovaConfig.keysCardX=fx;HovaConfig.keysCardY=fy;}case 6->{HovaConfig.effectCardX=fx;HovaConfig.effectCardY=fy;}case 7->{HovaConfig.extrasCardX=fx;HovaConfig.extrasCardY=fy;}case 8->{HovaConfig.armorBarsCardX=fx;HovaConfig.armorBarsCardY=fy;}case 9->{HovaConfig.itemDurabilityCardX=fx;HovaConfig.itemDurabilityCardY=fy;}
    }}
    @Override public void render(DrawContext c,int mx,int my,float delta){
        renderBackground(c,mx,my,delta);c.fill(0,0,width,height,0x99000000);
        c.drawCenteredTextWithShadow(textRenderer,"NOVA HUD EDITOR",width/2,18,0xFF72F58D);
        c.drawCenteredTextWithShadow(textRenderer,"ЛКМ — выбрать и двигать · колесо / ↑↓ — размер · R — сброс позиции · ESC — выход",width/2,34,0xFFE0EAE2);
        for(int i=0;i<10;i++){if(!enabled(i))continue;int x=getX(i),y=getY(i),w=widths[i],h=heights[i];
            c.fill(x,y,x+w,y+h,0xEE07110B);c.fill(x,y,x+w,y+2,0xFF31F45B);c.fill(x,y+h-2,x+w,y+h,0xFF31F45B);
            c.fill(x,y,x+2,y+h,0xFF31F45B);c.fill(x+w-2,y,x+w,y+h,0xFF31F45B);
            c.drawTextWithShadow(textRenderer,labels[i],x+9,y+8,0xFF8BFFA1);c.drawTextWithShadow(textRenderer,"DRAG",x+w-38,y+8,0xFFB7C9BC);
            if(i==6)c.drawTextWithShadow(textRenderer,"Speed / Strength / Fire Res.",x+9,y+29,0xFFEAF5EC);
            if(i==7)c.drawTextWithShadow(textRenderer,"Дополнительные включённые HUD",x+9,y+29,0xFFEAF5EC);
            if(i==8)c.drawTextWithShadow(textRenderer,"HEAD  CHEST  LEGS  FEET",x+9,y+29,0xFFEAF5EC);
            if(i==9)c.drawTextWithShadow(textRenderer,"ITEM DURABILITY",x+9,y+29,0xFFEAF5EC);
            if(i==1)for(int n=0;n<3;n++){int yy=y+28+n*42;c.fill(x+7,yy,x+w-7,yy+36,0xFF101D15);c.drawText(textRenderer,"Player_"+(n+1)+"     20 HP     ARMOR 80%",x+14,yy+12,0xFFEAF5EC,false);}
        }
        super.render(c,mx,my,delta);
    }
    @Override public boolean mouseClicked(Click click,boolean doubleClick){double mx=click.x(),my=click.y();if(click.button()==0){for(int i=9;i>=0;i--){if(!enabled(i))continue;int x=getX(i),y=getY(i);if(mx>=x&&mx<=x+widths[i]&&my>=y&&my<=y+heights[i]){selected=i;dragging=true;dragX=(int)mx-x;dragY=(int)my-y;return true;}}}return super.mouseClicked(click,doubleClick);}
    @Override public boolean mouseDragged(Click click,double dx,double dy){double mx=click.x(),my=click.y();if(click.button()==0&&dragging&&selected>=0){setPos(selected,Math.max(0,Math.min(width-widths[selected],(int)mx-dragX)),Math.max(0,Math.min(height-heights[selected],(int)my-dragY)));return true;}return super.mouseDragged(click,dx,dy);}
    @Override public boolean mouseReleased(Click click){if(click.button()==0&&dragging){dragging=false;HovaConfig.save();return true;}return super.mouseReleased(click);}
    private float getScale(int i){return switch(i){case 0->HovaConfig.statusCardScale;case 1->HovaConfig.nearbyCardScale;case 2->HovaConfig.targetCardScale;case 3->HovaConfig.armorCardScale;case 4->HovaConfig.cpsCardScale;case 5->HovaConfig.keysCardScale;default->1.0f;};}
    private void setScale(int i,float v){float scale=Math.max(0.5f,Math.min(2.0f,v));switch(i){case 0->HovaConfig.statusCardScale=scale;case 1->HovaConfig.nearbyCardScale=scale;case 2->HovaConfig.targetCardScale=scale;case 3->HovaConfig.armorCardScale=scale;case 4->HovaConfig.cpsCardScale=scale;case 5->HovaConfig.keysCardScale=scale;default->{return;}}HovaConfig.save();}
    @Override public boolean mouseScrolled(double mouseX,double mouseY,double horizontalAmount,double verticalAmount){if(selected>=0&&selected<6){setScale(selected,getScale(selected)+(verticalAmount>0?0.05f:-0.05f));return true;}return super.mouseScrolled(mouseX,mouseY,horizontalAmount,verticalAmount);}
    @Override public boolean keyPressed(KeyInput input){
        if(input.key()==82 && selected>=0){
            switch(selected){
                case 0->{HovaConfig.statusCardX=-1;HovaConfig.statusCardY=-1;}
                case 1->{HovaConfig.nearbyCardX=-1;HovaConfig.nearbyCardY=-1;}
                case 2->{HovaConfig.targetCardX=-1;HovaConfig.targetCardY=-1;}
                case 3->{HovaConfig.armorCardX=-1;HovaConfig.armorCardY=-1;}
                case 4->{HovaConfig.cpsCardX=-1;HovaConfig.cpsCardY=-1;}
                case 5->{HovaConfig.keysCardX=-1;HovaConfig.keysCardY=-1;}
                case 6->{HovaConfig.effectCardX=-1;HovaConfig.effectCardY=-1;}
                case 7->{HovaConfig.extrasCardX=-1;HovaConfig.extrasCardY=-1;}
                case 8->{HovaConfig.armorBarsCardX=-1;HovaConfig.armorBarsCardY=-1;}
                case 9->{HovaConfig.itemDurabilityCardX=-1;HovaConfig.itemDurabilityCardY=-1;}
            }
            HovaConfig.save();return true;
        }
        if(input.key()==265 && selected>=0 && selected<6){setScale(selected,getScale(selected)+0.05f);return true;}
        if(input.key()==264 && selected>=0 && selected<6){setScale(selected,getScale(selected)-0.05f);return true;}
        return super.keyPressed(input);
    }
    @Override public boolean shouldPause(){return false;}
}
