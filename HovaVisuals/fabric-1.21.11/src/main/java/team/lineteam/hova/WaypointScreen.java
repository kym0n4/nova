package team.lineteam.hova;

import net.minecraft.client.gui.DrawContext;
import net.minecraft.client.gui.screen.Screen;
import net.minecraft.client.gui.widget.ButtonWidget;
import net.minecraft.text.Text;
import java.util.List;

/** In-game waypoint manager. */
public final class WaypointScreen extends Screen {
    public WaypointScreen(){super(Text.literal("Nova Markers"));}
    @Override protected void init(){
        int x=width/2-145, y=height/2-105;
        addDrawableChild(ButtonWidget.builder(Text.literal("+ СОЗДАТЬ МЕТКУ ЗДЕСЬ"),b->{WaypointManager.addCurrent("Метка "+(WaypointManager.all().size()+1));clearAndInit();}).dimensions(x,y+24,290,22).build());
        List<WaypointManager.Waypoint> points=WaypointManager.all();
        for(int i=0;i<Math.min(points.size(),7);i++){
            final int index=i;WaypointManager.Waypoint p=points.get(i);
            String label=p.name()+"  ["+p.x()+", "+p.y()+", "+p.z()+"]  ×";
            addDrawableChild(ButtonWidget.builder(Text.literal(label),b->{WaypointManager.remove(index);clearAndInit();}).dimensions(x,y+54+i*25,290,21).build());
        }
        addDrawableChild(ButtonWidget.builder(Text.literal("ОЧИСТИТЬ ВСЕ"),b->{WaypointManager.clear();clearAndInit();}).dimensions(x,y+54+Math.min(points.size(),7)*25,140,21).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("НАЗАД"),b->{if(client!=null)client.setScreen(new HovaClickGuiScreen());}).dimensions(x+150,y+54+Math.min(points.size(),7)*25,140,21).build());
    }
    @Override public void render(DrawContext c,int mx,int my,float delta){
        renderBackground(c,mx,my,delta);
        int x=width/2-155,y=height/2-125;
        c.fill(x,y,x+310,y+270,0xF0141220);c.fill(x,y,x+310,y+3,0xFF9B78FF);
        c.drawCenteredTextWithShadow(textRenderer,"NOVA MARKERS",width/2,y+9,0xFFEDE7FF);
        c.drawCenteredTextWithShadow(textRenderer,"Создай метку в текущем месте. Нажми на строку, чтобы удалить.",width/2,y+252,0xFFBDB4D5);
        super.render(c,mx,my,delta);
    }
    @Override public boolean shouldPause(){return false;}
}