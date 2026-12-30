package team.lineteam.hova;

import net.minecraft.client.gui.DrawContext;
import net.minecraft.client.input.KeyInput;
import net.minecraft.client.gui.screen.Screen;
import net.minecraft.client.gui.widget.ButtonWidget;
import net.minecraft.text.Text;

public final class HovaKeybindScreen extends Screen {
    private static final String[] IDS={"menu","toggle","markers","editor","time","social"};
    private static final String[] LABELS={"Открыть меню визуала","Включить / выключить визуал","Открыть метки","Открыть HUD Editor","Переключить день / ночь","Открыть Nova Friends"};
    private int waiting=-1;
    public HovaKeybindScreen(){super(Text.literal("Nova Keybinds"));}
    @Override protected void init(){
        int x=width/2-155,y=height/2-145;
        for(int i=0;i<IDS.length;i++){
            final int index=i;
            addDrawableChild(ButtonWidget.builder(Text.literal(LABELS[i]+": "+(waiting==i?"НАЖМИ КЛАВИШУ":HovaKeybinds.name(HovaKeybinds.get(IDS[i])))),b->{waiting=index;clearAndInit();}).dimensions(x,y+i*32,310,24).build());
        }
        addDrawableChild(ButtonWidget.builder(Text.literal("СБРОСИТЬ БИНДЫ"),b->{HovaKeybinds.set("menu",344);HovaKeybinds.set("toggle",299);HovaKeybinds.set("markers",295);HovaKeybinds.set("editor",297);HovaKeybinds.set("time",298);HovaKeybinds.set("social",75);waiting=-1;clearAndInit();}).dimensions(x,y+200,150,22).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("НАЗАД"),b->{if(client!=null)client.setScreen(new HovaClickGuiScreen());}).dimensions(x+160,y+200,150,22).build());
    }
    @Override public boolean keyPressed(KeyInput input){
        if(waiting>=0){
            String id=IDS[waiting];
            HovaKeybinds.set(id,input.key()==256?-1:input.key());
            waiting=-1;clearAndInit();return true;
        }
        return super.keyPressed(input);
    }
    @Override public void render(DrawContext c,int mx,int my,float delta){
        renderBackground(c,mx,my,delta);
        int x=width/2-165,y=height/2-125;
        c.fill(x,y,x+330,y+220,0xF0141220);c.fill(x,y,x+330,y+3,0xFF9B78FF);
        c.drawCenteredTextWithShadow(textRenderer,"NOVA KEYBINDS",width/2,y+10,0xFF72E6A1);
        c.drawCenteredTextWithShadow(textRenderer,"Нажми кнопку действия, затем клавишу. ESC — отключить бинд.",width/2,y+196,0xFFBDB4D5);
        super.render(c,mx,my,delta);
    }
    @Override public boolean shouldPause(){return false;}
}
