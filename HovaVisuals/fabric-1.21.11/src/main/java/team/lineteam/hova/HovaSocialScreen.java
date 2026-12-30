package team.lineteam.hova;

import com.google.gson.*;
import net.fabricmc.loader.api.FabricLoader;
import net.minecraft.client.MinecraftClient;
import net.minecraft.client.gui.DrawContext;
import net.minecraft.client.gui.Click;
import net.minecraft.client.gui.screen.Screen;
import net.minecraft.client.gui.widget.ButtonWidget;
import net.minecraft.client.gui.widget.TextFieldWidget;
import net.minecraft.text.Text;

import java.net.URI;
import java.net.http.*;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.*;

public final class HovaSocialScreen extends Screen {
    private static final Gson GSON = new Gson();
    private static final HttpClient HTTP = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();
    private static final ExecutorService IO = Executors.newFixedThreadPool(2, r -> { Thread t=new Thread(r,"NovaFriends-IO"); t.setDaemon(true); return t; });
    private static final Path CONFIG = FabricLoader.getInstance().getConfigDir().resolve("nova-social.json");
    private String baseUrl="", token="", status="Подключение…", selectedId="", selectedNick="";
    private final List<Friend> friends=new ArrayList<>();
    private final List<Message> messages=new ArrayList<>();
    private TextFieldWidget addNick, messageInput;
    private ScheduledExecutorService poller;

    private record Friend(String id,String nick) {}
    private record Message(String from,String text,String time) {}

    public HovaSocialScreen(){ super(Text.literal("Nova Friends")); }

    @Override protected void init(){
        int left=width/2-205, top=height/2-145;
        loadConfig();
        addNick=new TextFieldWidget(textRenderer,left+12,top+48,170,20,Text.literal("Ник друга"));
        addNick.setMaxLength(16); addNick.setPlaceholder(Text.literal("Ник Nova"));
        addDrawableChild(addNick);
        addDrawableChild(ButtonWidget.builder(Text.literal("ДОБАВИТЬ"),b->sendFriendRequest()).dimensions(left+188,top+48,90,20).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("ОБНОВИТЬ"),b->refreshFriends()).dimensions(left+285,top+48,100,20).build());
        messageInput=new TextFieldWidget(textRenderer,left+12,top+250,285,20,Text.literal("Сообщение"));
        messageInput.setMaxLength(2000); messageInput.setPlaceholder(Text.literal("Сообщение…"));
        addDrawableChild(messageInput);
        addDrawableChild(ButtonWidget.builder(Text.literal("ОТПРАВИТЬ"),b->sendMessage()).dimensions(left+302,top+250,83,20).build());
        addDrawableChild(ButtonWidget.builder(Text.literal("ЗАКРЫТЬ"),b->{if(client!=null)client.setScreen(null);}).dimensions(left+285,top+282,100,20).build());
        if(token.isBlank())status="Войди в Nova Friends через лаунчер.";
        else {refreshFriends(); poller=Executors.newSingleThreadScheduledExecutor(r->{Thread t=new Thread(r,"NovaFriends-Poll");t.setDaemon(true);return t;});poller.scheduleAtFixedRate(()->{if(!selectedId.isBlank())refreshMessages();},5,5,TimeUnit.SECONDS);}
    }
    private void loadConfig(){
        try{JsonObject c=JsonParser.parseString(Files.readString(CONFIG)).getAsJsonObject();baseUrl=c.get("serverUrl").getAsString().replaceAll("/+$","");token=c.get("token").getAsString();}
        catch(Exception ignored){status="Сначала войди в Nova Friends в лаунчере.";}
    }
    private JsonObject request(String route,String method,JsonObject body) throws Exception {
        HttpRequest.Builder b=HttpRequest.newBuilder(URI.create(baseUrl+route)).timeout(Duration.ofSeconds(8)).header("Authorization","Bearer "+token).header("Content-Type","application/json");
        if("POST".equals(method))b.POST(HttpRequest.BodyPublishers.ofString(body==null?"{}":GSON.toJson(body)));else b.GET();
        HttpResponse<String> response=HTTP.send(b.build(),HttpResponse.BodyHandlers.ofString());
        JsonObject result=JsonParser.parseString(response.body()).getAsJsonObject();
        if(response.statusCode()<200||response.statusCode()>=300)throw new IllegalStateException(result.has("error")?result.get("error").getAsString():"Ошибка Nova Friends");
        return result;
    }
    private void refreshFriends(){
        if(token.isBlank())return;
        IO.submit(()->{try{JsonArray arr=request("/v1/friends","GET",null).getAsJsonArray("friends");List<Friend> next=new ArrayList<>();for(JsonElement e:arr){JsonObject f=e.getAsJsonObject();next.add(new Friend(f.get("id").getAsString(),f.get("nick").getAsString()));}synchronized(friends){friends.clear();friends.addAll(next);}status="Друзей: "+next.size();}catch(Exception e){status=e.getMessage();}});
    }
    private void sendFriendRequest(){
        String nick=addNick.getText().trim();if(nick.isBlank())return;
        IO.submit(()->{try{JsonObject body=new JsonObject();body.addProperty("nick",nick);request("/v1/friends/request","POST",body);status="Заявка отправлена: "+nick;addNick.setText("");refreshFriends();}catch(Exception e){status=e.getMessage();}});
    }
    private void refreshMessages(){
        if(selectedId.isBlank())return;
        IO.submit(()->{try{JsonArray arr=request("/v1/messages/"+selectedId,"GET",null).getAsJsonArray("messages");List<Message> next=new ArrayList<>();for(JsonElement e:arr){JsonObject m=e.getAsJsonObject();next.add(new Message(m.get("from").getAsString(),m.get("text").getAsString(),m.get("createdAt").getAsString()));}synchronized(messages){messages.clear();messages.addAll(next);}}catch(Exception e){status=e.getMessage();}});
    }
    private void sendMessage(){
        String text=messageInput.getText().trim();if(text.isBlank()||selectedId.isBlank())return;
        messageInput.setText("");
        IO.submit(()->{try{JsonObject body=new JsonObject();body.addProperty("text",text);request("/v1/messages/"+selectedId,"POST",body);refreshMessages();}catch(Exception e){status=e.getMessage();}});
    }
    @Override public boolean keyPressed(net.minecraft.client.input.KeyInput input){
        if(input.key()==256){if(client!=null)client.setScreen(null);return true;}
        if(input.key()==257 && messageInput!=null && messageInput.isFocused()){sendMessage();return true;}
        return super.keyPressed(input);
    }
    @Override public void render(DrawContext c,int mx,int my,float delta){
        renderBackground(c,mx,my,delta);
        int x=width/2-205,y=height/2-145;
        c.fill(x,y,x+410,y+320,0xF0101712);c.fill(x,y,x+410,y+3,0xFF65E572);
        c.drawTextWithShadow(textRenderer,"NOVA FRIENDS",x+12,y+12,0xFF65E572);
        c.drawTextWithShadow(textRenderer,status,x+12,y+30,0xFFB5C5B8);
        c.drawTextWithShadow(textRenderer,"ДРУЗЬЯ",x+12,y+78,0xFFEAF5EC);
        int fy=y+96;
        synchronized(friends){for(int i=0;i<Math.min(friends.size(),5);i++){Friend f=friends.get(i);int row=fy+i*25;boolean active=f.id.equals(selectedId);c.fill(x+12,row,x+180,row+21,active?0xFF294A30:0xFF17251B);c.drawTextWithShadow(textRenderer,f.nick,x+19,row+7,0xFFEAF5EC);}}
        c.drawTextWithShadow(textRenderer,selectedNick.isBlank()?"ВЫБЕРИ ДРУГА":selectedNick,x+195,y+80,0xFFEAF5EC);
        int myY=y+102;
        synchronized(messages){int start=Math.max(0,messages.size()-6);for(int i=start;i<messages.size();i++){Message m=messages.get(i);String prefix=m.from.equals(selectedId)?"← ":"→ ";String line=prefix+m.text; if(line.length()>31)line=line.substring(0,28)+"…";c.drawTextWithShadow(textRenderer,line,x+195,myY,0xFFD4E3D7);myY+=22;}}
        super.render(c,mx,my,delta);
    }
    @Override public boolean mouseClicked(Click click, boolean doubleClick){
        double mouseX=click.x(), mouseY=click.y();
        int x=width/2-205,y=height/2-145;
        if(mouseX>=x+12&&mouseX<=x+180&&mouseY>=y+96&&mouseY<y+221){
            int index=(int)((mouseY-(y+96))/25);
            synchronized(friends){if(index>=0&&index<friends.size()){Friend f=friends.get(index);selectedId=f.id;selectedNick=f.nick;refreshMessages();}}
        }
        return super.mouseClicked(click,doubleClick);
    }
    @Override public void close(){if(poller!=null)poller.shutdownNow();super.close();}
    @Override public boolean shouldPause(){return false;}
}
