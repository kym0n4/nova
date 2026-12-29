package team.lineteam.hova;

import net.fabricmc.fabric.api.client.rendering.v1.HudRenderCallback;
import net.minecraft.client.MinecraftClient;
import net.minecraft.client.gl.RenderPipelines;
import net.minecraft.client.network.PlayerListEntry;
import net.minecraft.entity.LivingEntity;
import net.minecraft.entity.EquipmentSlot;
import net.minecraft.util.hit.EntityHitResult;
import net.minecraft.util.math.BlockPos;
import net.minecraft.item.ItemStack;
import net.minecraft.item.Items;

public final class HovaHud {
    public static boolean showFps = true;
    public static boolean showPing = true;
    public static boolean showCoordinates = false;
    public static boolean showArmorHud = true;
    public static boolean showTargetHud = true;
    public static boolean showPotionHud = true;
    public static boolean showTotemCounter = true;
    public static boolean showWorldClock = false;
    public static boolean showHealth = true;
    public static boolean showHunger = true;
    public static boolean showSpeed = false;
    public static boolean showDirection = false;
    public static boolean showNear = true;
    public static boolean showBiome = false;
    public static boolean showDimension = false;
    public static boolean showExperience = true;
    public static boolean showHeldItem = false;
    public static boolean showKeystrokes = true, showCompass = false, showCps = false;
    public static boolean showYawPitch = false;
    public static boolean showChunkCoords = false;
    public static boolean showDayCount = false;
    public static boolean showMoonPhase = false;
    public static boolean showWeather = false;
    public static boolean showLightLevel = false;
    public static boolean showSkyLight = false;
    public static boolean showBlockLight = false;
    public static boolean showTargetBlock = false;
    public static boolean showTargetDistance = false;
    public static boolean showOffhand = false;
    public static boolean showHotbarSlot = false;
    public static boolean showEmptySlots = false;
    public static boolean showArmorAverage = false;
    public static boolean showEffectCount = false;
    public static boolean showNearbyEntities = false;
    public static boolean showNearbyMobs = false;
    public static boolean showDroppedItems = false;
    public static boolean showBiomeTemp = false;
    public static boolean showBlockBelow = false;
    public static boolean showMiniSword = false;
    public static boolean showMiniShield = false;
    public static boolean showMiniBow = false;
    public static boolean showMiniCrossbow = false;
    public static boolean showMiniTrident = false;
    public static boolean showMiniTotem = false;
    public static boolean showMiniPotion = false;
    public static boolean showMiniGoldenApple = false;
    public static boolean showMiniPearl = false;
    public static boolean showMiniClock = false;
    public static boolean showMiniCompass = false;
    public static boolean showMiniElytra = false;
    public static boolean showFlightStatus = false;
    public static boolean showHeldDurabilityBar = false;
    public static boolean showArmorDurabilityBars = false;
    public static boolean showEnchantMarker = false;
    public static boolean showHotbarItemName = false;
    public static boolean showEffectIcons = false;
    public static boolean showUseProgress = false;
    public static boolean showOffhandIcon = false;
    private static boolean leftMouseDown, rightMouseDown;
    private static int leftClicks, rightClicks, leftCps, rightCps;
    private static long cpsWindowStart = System.currentTimeMillis();
private HovaHud() {}
    private static void fillGui(net.minecraft.client.gui.DrawContext c,int x1,int y1,int x2,int y2,int color){ c.fill(RenderPipelines.GUI,x1,y1,x2,y2,color); }
    private static void roundedFill(net.minecraft.client.gui.DrawContext c,int x,int y,int w,int h,int r,int color){
        r=Math.max(1,Math.min(r,Math.min(w,h)/2));
        for(int row=0;row<h;row++){double dy=row<r?r-row-0.5:row>=h-r?row-(h-r)+0.5:0;int inset=(row<r||row>=h-r)?r-(int)Math.floor(Math.sqrt(Math.max(0,r*r-dy*dy))):0;fillGui(c,x+inset,y+row,x+w-inset,y+row+1,color);}
    }
    private static int cardBg() { return (Math.max(0,Math.min(255,HovaConfig.cardBackgroundAlpha)) << 24) | (HovaConfig.cardBackgroundColor & 0x00FFFFFF); }
    private static void neonCard(net.minecraft.client.gui.DrawContext c,int x,int y,int w,int h){
        int b=Math.max(1,Math.min(5,HovaConfig.cardBorderWidth)),r=Math.max(0,Math.min(14,HovaConfig.cardCornerRadius));
        if(HovaConfig.cardGlow){int glow=(HovaConfig.cardBorderColor&0x00FFFFFF)|0x44000000;roundedFill(c,x-1,y-1,w+2,h+2,r+2,glow);}
        roundedFill(c,x,y,w,h,r,HovaConfig.cardBorderColor);
        int innerW=Math.max(1,w-b*2),innerH=Math.max(1,h-b*2);
        roundedFill(c,x+b,y+b,innerW,innerH,Math.max(0,r-b),cardBg());
    }
    private static int anchorX(int a,int w,int sw){return a==1?8:a==2?sw-w-8:a==3?(sw-w)/2:8;}
    private static int anchorY(int a,int h,int sh){return a==1||a==2?sh-h-8:a==3?sh-h-48:8;}
    private static int cardX(int x,int fallback,int w,int sw){return Math.max(0,Math.min(sw-w,x<0?fallback:x));}
    private static int cardY(int y,int fallback,int h,int sh){return Math.max(0,Math.min(sh-h,y<0?fallback:y));}
    private static void metric(net.minecraft.client.gui.DrawContext c,MinecraftClient m,String l,String v,int x,int y,int color){c.drawText(m.textRenderer,hudText(l),x,y,HovaConfig.cardTextColor,false);c.drawTextWithShadow(m.textRenderer,hudText(v),x,y+11,color);}
    private static void beginCardScale(net.minecraft.client.gui.DrawContext context, int x, int y, float scale) {
        float s = Math.max(0.2f, Math.min(2.0f, scale));
        context.getMatrices().pushMatrix();
        context.getMatrices().translate(x * (1.0f - s), y * (1.0f - s));
        context.getMatrices().scale(s, s);
    }
    private static void endCardScale(net.minecraft.client.gui.DrawContext context) {
        context.getMatrices().popMatrix();
    }
    private static String playerDirection(net.minecraft.entity.player.PlayerEntity self, net.minecraft.entity.player.PlayerEntity other) {
        double dx = other.getX() - self.getX();
        double dz = other.getZ() - self.getZ();
        double worldAngle = (Math.toDegrees(Math.atan2(-dx, dz)) + 360.0) % 360.0;
        // Show direction relative to where the local player is looking.
        double relativeAngle = (worldAngle - self.getYaw() + 360.0) % 360.0;
        String[] arrows = {"↑", "↖", "←", "↙", "↓", "↘", "→", "↗"};
        String arrow = arrows[(int) Math.round(relativeAngle / 45.0) % 8];
        return arrow + " · " + Math.round(self.distanceTo(other)) + "m";
    }
    private static int armorPercent(net.minecraft.entity.player.PlayerEntity p){int left=0,max=0;for(EquipmentSlot slot:new EquipmentSlot[]{EquipmentSlot.HEAD,EquipmentSlot.CHEST,EquipmentSlot.LEGS,EquipmentSlot.FEET}){ItemStack a=p.getEquippedStack(slot);if(!a.isEmpty()){if(a.isDamageable()){left+=Math.max(0,a.getMaxDamage()-a.getDamage());max+=a.getMaxDamage();}else{left++;max++;}}}return max==0?0:left*100/max;}
    private static void playerCard(net.minecraft.client.gui.DrawContext c,MinecraftClient m,net.minecraft.entity.player.PlayerEntity p,int x,int y,int w,String direction){
        neonCard(c,x,y,w,34);
        float hp=p.getHealth(),mx=p.getMaxHealth();
        String h=String.format(java.util.Locale.ROOT,"%.1f/%.1f HP",hp,mx);
        String name=p.getName().getString();
        int nameMax=Math.max(40,w-m.textRenderer.getWidth(h)-28);
        if(m.textRenderer.getWidth(name)>nameMax)name=m.textRenderer.trimToWidth(name,nameMax);
        c.drawTextWithShadow(m.textRenderer,name,x+9,y+5,HovaConfig.cardTextColor);
        c.drawTextWithShadow(m.textRenderer,hudText(h),x+w-9-m.textRenderer.getWidth(h),y+5,hp<=mx*.3f?0xFFFF7777:HovaConfig.cardAccentColor);
        c.drawText(m.textRenderer,direction,x+9,y+20,HovaConfig.cardTextColor,false);
        String armor="ARMOR "+armorPercent(p)+"%";
        c.drawText(m.textRenderer,armor,x+w-9-m.textRenderer.getWidth(armor),y+20,HovaConfig.cardAccentColor,false);
    }

    // Every textual HUD feature is rendered as its own compact card. The accent is
    // stable per feature label, so widgets remain visually distinct while values update.
    private static net.minecraft.text.Text hudText(String value) {
        String font = HovaConfig.hudFont == 1 ? "uniform" : "default";
        return net.minecraft.text.Text.literal(value).setStyle(net.minecraft.text.Style.EMPTY.withFont(new net.minecraft.text.StyleSpriteSource.Font(net.minecraft.util.Identifier.of("minecraft", font))));
    }

    private static void drawWidgetText(net.minecraft.client.gui.DrawContext context, MinecraftClient client,
                                       String text, int x, int y, int textColor) {
        String key = text == null ? "HUD" : text.replaceAll("[0-9].*$", "").trim();
        int hash = Math.abs(key.toLowerCase(java.util.Locale.ROOT).hashCode());
        int[] accents = {HovaConfig.cardAccentColor, HovaConfig.cardAccentColor, HovaConfig.cardAccentColor, HovaConfig.cardAccentColor,
                         HovaConfig.cardAccentColor, HovaConfig.cardAccentColor, HovaConfig.cardAccentColor, HovaConfig.cardAccentColor};
        int accent = accents[hash % accents.length];
        int width = Math.max(28, client.textRenderer.getWidth(text) + 12);
neonCard(context, x, y - 2, width, 13);
        fillGui(context,x, y - 2, x + Math.max(2,HovaConfig.cardBorderWidth), y + 11, accent);
        context.drawTextWithShadow(client.textRenderer, hudText(text), x + 6, y, textColor);
    }

    private static void drawItemWidget(net.minecraft.client.gui.DrawContext context, ItemStack stack, int x, int y) {
        if (stack.isEmpty()) return;
        String key = stack.getItem().toString();
        int[] accents = {HovaConfig.cardAccentColor, HovaConfig.cardAccentColor, HovaConfig.cardAccentColor, HovaConfig.cardAccentColor,
                         HovaConfig.cardAccentColor, HovaConfig.cardAccentColor};
        int accent = accents[Math.abs(key.hashCode()) % accents.length];
        neonCard(context, x - 3, y - 3, 22, 22);
        fillGui(context,x - 3, y - 3, x + 19, y - 3 + Math.max(2,HovaConfig.cardBorderWidth), accent);
        context.drawItem(stack, x, y);
    }

    private static void drawKey(net.minecraft.client.gui.DrawContext context, MinecraftClient client, String label, int x, int y, int key, long handle) {
        boolean down = org.lwjgl.glfw.GLFW.glfwGetKey(handle, key) == org.lwjgl.glfw.GLFW.GLFW_PRESS;
        int color = down ? HovaConfig.cardAccentColor : HovaConfig.cardTextColor;
        int width = Math.max(20, client.textRenderer.getWidth(label) + 8);
        fillGui(context,x, y, x + width, y + 17, cardBg());
        context.drawCenteredTextWithShadow(client.textRenderer, hudText(label), x + width / 2, y + 4, color);
    }

    private static void drawFpsWidget(net.minecraft.client.gui.DrawContext context, MinecraftClient client, int x, int y) {
        int fps = client.getCurrentFps();
        String value = Integer.toString(fps);
        String label = HovaConfig.fpsShowLabel ? "FPS" : "";
        String icon = HovaConfig.fpsShowIcon ? "✦ " : "";
        int valueColor = fps >= 120 ? HovaConfig.cardAccentColor : fps >= 60 ? 0xFFB7E58B : HovaConfig.cardAccentColor;
        if (HovaConfig.fpsStyle == 0) {
            context.drawTextWithShadow(client.textRenderer, icon + (label.isEmpty() ? "" : label + " ") + value, x, y, valueColor);
            return;
        }
        String prefix = icon + (label.isEmpty() ? "" : label + " ");
        int width = client.textRenderer.getWidth(prefix) + client.textRenderer.getWidth(value) + 18;
        int height = 20;
        int bg = HovaConfig.fpsStyle == 2 ? cardBg() : cardBg();
        fillGui(context,x, y, x + width, y + height, bg);
        fillGui(context,x, y, x + width, y + 1, HovaConfig.cardAccentColor);
        fillGui(context,x, y + height - 1, x + width, y + height, HovaConfig.cardBorderColor);
        fillGui(context,x, y, x + 1, y + height, HovaConfig.cardAccentColor);
        fillGui(context,x + width - 1, y, x + width, y + height, HovaConfig.cardBorderColor);
        fillGui(context,x + 5, y + 5, x + 7, y + 15, valueColor);
        context.drawTextWithShadow(client.textRenderer, prefix, x + 11, y + 6, 0xFFB8C7BD);
        int valueX = x + 11 + client.textRenderer.getWidth(prefix);
        context.drawTextWithShadow(client.textRenderer, value, valueX, y + 6, valueColor);
        if (HovaConfig.fpsStyle == 3) fillGui(context,x + width - 4, y + 4, x + width - 2, y + 16, HovaConfig.cardAccentColor);
    }

    @SuppressWarnings("deprecation")
    public static void register() {
        HudRenderCallback.EVENT.register((drawContext, tickCounter) -> {
            HovaConfig.reloadIfChanged();
            MinecraftClient client = MinecraftClient.getInstance();
            if (!HovaConfig.visualsEnabled || client.player == null || client.options.hudHidden) return;
            WaypointManager.renderHud(drawContext);
            int screenW=client.getWindow().getScaledWidth(),screenH=client.getWindow().getScaledHeight();
            if (HovaConfig.standaloneFpsEnabled) {
                int fpsWidth = client.textRenderer.getWidth((HovaConfig.fpsShowIcon ? "✦ " : "") +
                    (HovaConfig.fpsShowLabel ? "FPS " : "") + Integer.toString(client.getCurrentFps())) + 18;
                int fpsX = HovaConfig.standaloneFpsX < 0 ? Math.max(4, screenW - fpsWidth - 12) :
                    Math.max(0, Math.min(screenW - fpsWidth, Math.round(HovaConfig.standaloneFpsX * screenW / 1920f)));
                int fpsY = HovaConfig.standaloneFpsY < 0 ? 12 :
                    Math.max(0, Math.min(screenH - 24, Math.round(HovaConfig.standaloneFpsY * screenH / 1080f)));
                beginCardScale(drawContext, fpsX, fpsY, HovaConfig.standaloneFpsScale);
                drawFpsWidget(drawContext, client, fpsX, fpsY);
                endCardScale(drawContext);
            }
            int x=HovaConfig.extrasCardX<0?8:Math.round(HovaConfig.extrasCardX*screenW/1920f),y=HovaConfig.extrasCardY<0?8:Math.round(HovaConfig.extrasCardY*screenH/1080f);
            if(showFps||(showPing&&client.getNetworkHandler()!=null)||showCoordinates){
                int cw=286,ch=34,cx=cardX(HovaConfig.statusCardX<0?-1:Math.round(HovaConfig.statusCardX*screenW/1920f),anchorX(HovaConfig.statusCardPosition,cw,screenW),cw,screenW),cy=cardY(HovaConfig.statusCardY<0?-1:Math.round(HovaConfig.statusCardY*screenH/1080f),anchorY(HovaConfig.statusCardPosition,ch,screenH),ch,screenH);beginCardScale(drawContext,cx,cy,HovaConfig.statusCardScale);neonCard(drawContext,cx,cy,cw,ch);int col=cx+10;
                if(showFps){int fps=client.getCurrentFps();metric(drawContext,client,"FPS",Integer.toString(fps),col,cy+5,fps>=120?HovaConfig.cardAccentColor:fps>=60?HovaConfig.cardAccentColor:HovaConfig.cardAccentColor);}col+=91;
                if(showPing&&client.getNetworkHandler()!=null){PlayerListEntry e=client.getNetworkHandler().getPlayerListEntry(client.player.getUuid());if(e!=null)metric(drawContext,client,"PING",e.getLatency()+" ms",col,cy+5,0xFF65F58A);}col+=91;
                if(showCoordinates){BlockPos p=client.player.getBlockPos();metric(drawContext,client,"XYZ",p.getX()+" "+p.getY()+" "+p.getZ(),col,cy+5,HovaConfig.cardTextColor);}y=cy+ch+8;endCardScale(drawContext);
            }
            if (HovaConfig.showTimeWidget && HovaConfig.timeOverrideEnabled) {
                String timeLabel = HovaConfig.localNight ? "NIGHT" : "DAY";
                int width = client.textRenderer.getWidth(timeLabel) + 28;
                fillGui(drawContext,x, y, x + width, y + 20, cardBg());
                fillGui(drawContext,x, y, x + width, y + 1, HovaConfig.cardAccentColor);
                fillGui(drawContext,x, y + 19, x + width, y + 20, HovaConfig.cardBorderColor);
                fillGui(drawContext,x, y, x + 1, y + 20, HovaConfig.cardAccentColor);
                fillGui(drawContext,x + width - 1, y, x + width, y + 20, HovaConfig.cardBorderColor);
                drawWidgetText(drawContext, client, "☼ " + timeLabel, x + 7, y + 6, HovaConfig.cardTextColor);
                y += 24;
            }
            if (showHunger) {
                int food = client.player.getHungerManager().getFoodLevel();
                drawWidgetText(drawContext, client, "HUNGER: " + food + "/20", x, y,
                    food <= 6 ? 0xFFFF7777 : HovaConfig.cardAccentColor);
                y += 12;
            }
            if (showSpeed) {
                double speed = client.player.getVelocity().horizontalLength() * 20.0;
                drawWidgetText(drawContext, client,
                    String.format(java.util.Locale.ROOT, "SPEED: %.2f m/s", speed), x, y, HovaConfig.cardAccentColor);
                y += 12;
            }
if (showWorldClock && client.world != null) {
                long dayTicks = Math.floorMod(client.world.getTimeOfDay(), 24000L);
                int hour = (int) ((dayTicks / 1000L + 6L) % 24L);
                int minute = (int) ((dayTicks % 1000L) * 60L / 1000L);
                drawWidgetText(drawContext, client,
                    String.format(java.util.Locale.ROOT, "TIME: %02d:%02d", hour, minute), x, y, 0xFFFFD27A);
                y += 12;
            }
            int effectX=HovaConfig.effectCardX<0?8:Math.round(HovaConfig.effectCardX*screenW/1920f), effectY=HovaConfig.effectCardY<0?screenH/2-40:Math.round(HovaConfig.effectCardY*screenH/1080f);
            if (showPotionHud) {
                int shown = 0;
                for (var effect : client.player.getStatusEffects()) {
                    if (shown >= 5) break;
                    String effectName = effect.getEffectType().value().getName().getString();
                    int totalSeconds = Math.max(0, effect.getDuration()) / 20;
                    String duration = String.format(java.util.Locale.ROOT, "%d:%02d", totalSeconds / 60, totalSeconds % 60);
                    drawWidgetText(drawContext, client,
                        effectName + " " + duration, effectX, effectY, 0xFFB9D8FF);
                    effectY += 12;
                    shown++;
                }
            }
            if (showExperience) {
                String xpLine = "LEVEL: " + client.player.experienceLevel + "  XP: " + Math.round(client.player.experienceProgress * 100) + "%";
                drawWidgetText(drawContext, client, xpLine, x, y, HovaConfig.cardAccentColor);
                y += 12;
            }
            if (showHeldItem) {
                ItemStack held = client.player.getMainHandStack();
                String heldLine = held.isEmpty() ? "HAND: EMPTY" : "HAND: " + held.getName().getString() + (held.isDamageable() ? " " + ((held.getMaxDamage() - held.getDamage()) * 100 / held.getMaxDamage()) + "%" : "");
                drawWidgetText(drawContext, client, heldLine, x, y, 0xFFE0E8E2);
                y += 12;
            }
            if (showBiome && client.world != null) {
                String biome = client.world.getBiome(client.player.getBlockPos()).getKey()
                    .map(key -> key.getValue().getPath()).orElse("unknown");
                drawWidgetText(drawContext, client, "BIOME: " + biome, x, y, 0xFF9ED9C0);
                y += 12;
            }
            if (showDimension && client.world != null) {
                String dimension = client.world.getRegistryKey().getValue().getPath().toUpperCase(java.util.Locale.ROOT);
                drawWidgetText(drawContext, client, "DIMENSION: " + dimension, x, y, 0xFF9ED9C0);
                y += 12;
            }
            if(showNear&&client.world!=null){
                java.util.List<net.minecraft.entity.player.PlayerEntity> nearby=new java.util.ArrayList<>();
                for(var other:client.world.getPlayers())if(other!=client.player&&!other.isSpectator()&&client.player.distanceTo(other)<=64.0f)nearby.add(other);
                int count=Math.min(5,nearby.size()),cw=286,ch=24+Math.max(1,count)*36,nx=cardX(HovaConfig.nearbyCardX<0?-1:Math.round(HovaConfig.nearbyCardX*screenW/1920f),anchorX(HovaConfig.nearbyCardPosition,cw,screenW),cw,screenW),ny=cardY(HovaConfig.nearbyCardY<0?-1:Math.round(HovaConfig.nearbyCardY*screenH/1080f),anchorY(HovaConfig.nearbyCardPosition,ch,screenH),ch,screenH);
                beginCardScale(drawContext,nx,ny,HovaConfig.nearbyCardScale);neonCard(drawContext,nx,ny,cw,ch);drawContext.drawTextWithShadow(client.textRenderer,hudText("PLAYERS NEARBY"),nx+9,ny+7,HovaConfig.cardAccentColor);int ry=ny+20;
                if(count==0)drawContext.drawText(client.textRenderer,"Nobody within 64 blocks",nx+9,ry+4,0xFF9AB7A1,false);else for(int i=0;i<count;i++){var player=nearby.get(i);playerCard(drawContext,client,player,nx+5,ry,cw-10,playerDirection(client.player,player));ry+=36;}endCardScale(drawContext);
            }
            if (showKeystrokes || showCompass) {
                int rightX = HovaConfig.keysCardX < 0 ? screenW - 92 : Math.round(HovaConfig.keysCardX*screenW/1920f);
                int rightY = HovaConfig.keysCardY < 0 ? 28 : Math.round(HovaConfig.keysCardY*screenH/1080f);
                beginCardScale(drawContext, rightX, rightY, HovaConfig.keysCardScale);
                neonCard(drawContext, rightX - 5, rightY - 5, 92, showCompass ? (showKeystrokes ? 88 : 28) : (showKeystrokes ? 70 : 28));
                long handle = client.getWindow().getHandle();
                if (showKeystrokes) {
                    drawKey(drawContext, client, "W", rightX + 22, rightY, org.lwjgl.glfw.GLFW.GLFW_KEY_W, handle);
                    drawKey(drawContext, client, "A", rightX, rightY + 20, org.lwjgl.glfw.GLFW.GLFW_KEY_A, handle);
                    drawKey(drawContext, client, "S", rightX + 22, rightY + 20, org.lwjgl.glfw.GLFW.GLFW_KEY_S, handle);
                    drawKey(drawContext, client, "D", rightX + 44, rightY + 20, org.lwjgl.glfw.GLFW.GLFW_KEY_D, handle);
                    drawKey(drawContext, client, "SPACE", rightX, rightY + 40, org.lwjgl.glfw.GLFW.GLFW_KEY_SPACE, handle);
                    drawKey(drawContext, client, "SHIFT", rightX + 48, rightY + 40, org.lwjgl.glfw.GLFW.GLFW_KEY_LEFT_SHIFT, handle);
                }
                if (showCompass) {
                    String compass = "COMPASS: " + client.player.getHorizontalFacing().asString().toUpperCase(java.util.Locale.ROOT) + " / " + Math.round(client.player.getYaw()) + "°";
                    drawWidgetText(drawContext, client, compass, rightX - 8, rightY + (showKeystrokes ? 66 : 4), HovaConfig.cardAccentColor);
                }
                endCardScale(drawContext);
            }
            if (showCps) {
                long handle = client.getWindow().getHandle();
                boolean leftDown = org.lwjgl.glfw.GLFW.glfwGetMouseButton(handle, org.lwjgl.glfw.GLFW.GLFW_MOUSE_BUTTON_LEFT) == org.lwjgl.glfw.GLFW.GLFW_PRESS;
                boolean rightDown = org.lwjgl.glfw.GLFW.glfwGetMouseButton(handle, org.lwjgl.glfw.GLFW.GLFW_MOUSE_BUTTON_RIGHT) == org.lwjgl.glfw.GLFW.GLFW_PRESS;
                if (leftDown && !leftMouseDown) leftClicks++;
                if (rightDown && !rightMouseDown) rightClicks++;
                leftMouseDown = leftDown; rightMouseDown = rightDown;
                long now = System.currentTimeMillis();
                if (now - cpsWindowStart >= 1000L) {
                    leftCps = leftClicks; rightCps = rightClicks;
                    leftClicks = 0; rightClicks = 0; cpsWindowStart = now;
                }
                int cpsX = HovaConfig.cpsCardX < 0 ? screenW - 140 : Math.round(HovaConfig.cpsCardX*screenW/1920f);
                int cpsY = HovaConfig.cpsCardY < 0 ? screenH - 42 : Math.round(HovaConfig.cpsCardY*screenH/1080f);
                beginCardScale(drawContext, cpsX, cpsY, HovaConfig.cpsCardScale);
                neonCard(drawContext, cpsX, cpsY, 118, 24);
                drawContext.drawTextWithShadow(client.textRenderer, hudText("CPS  L " + leftCps + "  R " + rightCps), cpsX + 8, cpsY + 8, HovaConfig.cardAccentColor);
                endCardScale(drawContext);
            }

            if (client.world != null) {
                BlockPos playerPos = client.player.getBlockPos();
                if (showYawPitch) { drawWidgetText(drawContext, client, String.format(java.util.Locale.ROOT, "YAW/PITCH: %.1f / %.1f", client.player.getYaw(), client.player.getPitch()), x, y, 0xFFB9D8FF); y += 12; }
                if (showChunkCoords) { var chunk = client.player.getChunkPos(); drawWidgetText(drawContext, client, "CHUNK: " + chunk.x + " / " + chunk.z, x, y, 0xFFB9D8FF); y += 12; }
                if (showDayCount) { drawWidgetText(drawContext, client, "DAY: " + (client.world.getTimeOfDay() / 24000L + 1L), x, y, 0xFFFFD27A); y += 12; }
                if (showMoonPhase) { drawWidgetText(drawContext, client, "MOON PHASE: " + (int) ((client.world.getTimeOfDay() / 24000L) % 8L), x, y, 0xFFFFD27A); y += 12; }
                if (showWeather) { String weather = client.world.isThundering() ? "THUNDER" : client.world.isRaining() ? "RAIN" : "CLEAR"; drawWidgetText(drawContext, client, "WEATHER: " + weather, x, y, 0xFF9ED9C0); y += 12; }
                if (showLightLevel) { drawWidgetText(drawContext, client, "LIGHT: " + client.world.getLightLevel(playerPos), x, y, 0xFFFFD27A); y += 12; }
                if (showSkyLight) { drawWidgetText(drawContext, client, "SKY LIGHT: " + client.world.getLightLevel(net.minecraft.world.LightType.SKY, playerPos), x, y, 0xFFFFD27A); y += 12; }
                if (showBlockLight) { drawWidgetText(drawContext, client, "BLOCK LIGHT: " + client.world.getLightLevel(net.minecraft.world.LightType.BLOCK, playerPos), x, y, 0xFFFFD27A); y += 12; }
                if (showTargetBlock && client.crosshairTarget instanceof net.minecraft.util.hit.BlockHitResult blockHit) { String blockName = client.world.getBlockState(blockHit.getBlockPos()).getBlock().getName().getString(); drawWidgetText(drawContext, client, "BLOCK: " + blockName, x, y, 0xFFB9D8FF); y += 12; }
                if (showTargetDistance && client.crosshairTarget != null) { double d = Math.sqrt(client.player.squaredDistanceTo(client.crosshairTarget.getPos())); drawWidgetText(drawContext, client, String.format(java.util.Locale.ROOT, "TARGET DIST: %.1fm", d), x, y, 0xFFB9D8FF); y += 12; }
                if (showOffhand) { ItemStack off = client.player.getOffHandStack(); drawWidgetText(drawContext, client, "OFFHAND: " + (off.isEmpty() ? "EMPTY" : off.getName().getString()), x, y, 0xFFE0E8E2); y += 12; }
                if (showHotbarSlot) { drawWidgetText(drawContext, client, "HOTBAR SLOT: " + (client.player.getInventory().getSelectedSlot() + 1), x, y, 0xFFE0E8E2); y += 12; }
                if (showEmptySlots) { drawWidgetText(drawContext, client, "EMPTY SLOTS: " + java.util.stream.IntStream.range(0, 36).filter(i -> client.player.getInventory().getStack(i).isEmpty()).count(), x, y, 0xFFE0E8E2); y += 12; }
                if (showArmorAverage) { int total = 0, count = 0; for (EquipmentSlot slot : new EquipmentSlot[]{EquipmentSlot.HEAD, EquipmentSlot.CHEST, EquipmentSlot.LEGS, EquipmentSlot.FEET}) { ItemStack a = client.player.getEquippedStack(slot); if (!a.isEmpty()) { total += a.isDamageable() ? (a.getMaxDamage()-a.getDamage())*100/a.getMaxDamage() : 100; count++; } } drawWidgetText(drawContext, client, "ARMOR AVG: " + (count == 0 ? 0 : total/count) + "%", x, y, 0xFFE0E8E2); y += 12; }
                if (showEffectCount) { drawWidgetText(drawContext, client, "ACTIVE EFFECTS: " + client.player.getStatusEffects().size(), x, y, 0xFFB9D8FF); y += 12; }
                if (showNearbyEntities && !HovaConfig.fpsBoost) { int count = client.world.getEntitiesByClass(net.minecraft.entity.Entity.class, client.player.getBoundingBox().expand(16.0), e -> e != client.player).size(); drawWidgetText(drawContext, client, "ENTITIES (16M): " + count, x, y, 0xFFB9D8FF); y += 12; }
                if (showNearbyMobs && !HovaConfig.fpsBoost) { int count = client.world.getEntitiesByClass(net.minecraft.entity.mob.MobEntity.class, client.player.getBoundingBox().expand(32.0), e -> true).size(); drawWidgetText(drawContext, client, "MOBS (32M): " + count, x, y, 0xFFB9D8FF); y += 12; }
                if (showDroppedItems && !HovaConfig.fpsBoost) { int count = client.world.getEntitiesByClass(net.minecraft.entity.ItemEntity.class, client.player.getBoundingBox().expand(16.0), e -> true).size(); drawWidgetText(drawContext, client, "DROPPED ITEMS: " + count, x, y, 0xFFB9D8FF); y += 12; }
                if (showBiomeTemp) { float temp = client.world.getBiome(playerPos).value().getTemperature(); drawWidgetText(drawContext, client, String.format(java.util.Locale.ROOT, "BIOME TEMP: %.2f", temp), x, y, 0xFF9ED9C0); y += 12; }
                if (showBlockBelow) { String below = client.world.getBlockState(playerPos.down()).getBlock().getName().getString(); drawWidgetText(drawContext, client, "UNDERFOOT: " + below, x, y, 0xFF9ED9C0); y += 12; }
            }

            int itemY = HovaConfig.extrasCardY<0?screenH-58:Math.round(HovaConfig.extrasCardY*screenH/1080f);
            int itemX = HovaConfig.extrasCardX<0?screenW/2-90:Math.round(HovaConfig.extrasCardX*screenW/1920f);
            ItemStack mainHand = client.player.getMainHandStack();
            ItemStack offHand = client.player.getOffHandStack();
            if (showMiniSword && mainHand.getItem().toString().toLowerCase(java.util.Locale.ROOT).contains("sword")) { drawItemWidget(drawContext, mainHand, itemX, itemY); itemX += 22; }
            if (showMiniShield && (mainHand.isOf(Items.SHIELD) || offHand.isOf(Items.SHIELD))) { drawItemWidget(drawContext, mainHand.isOf(Items.SHIELD) ? mainHand : offHand, itemX, itemY); itemX += 22; }
            if (showMiniBow && (mainHand.isOf(Items.BOW) || offHand.isOf(Items.BOW))) { drawItemWidget(drawContext, mainHand.isOf(Items.BOW) ? mainHand : offHand, itemX, itemY); itemX += 22; }
            if (showMiniCrossbow && (mainHand.isOf(Items.CROSSBOW) || offHand.isOf(Items.CROSSBOW))) { drawItemWidget(drawContext, mainHand.isOf(Items.CROSSBOW) ? mainHand : offHand, itemX, itemY); itemX += 22; }
            if (showMiniTrident && (mainHand.isOf(Items.TRIDENT) || offHand.isOf(Items.TRIDENT))) { drawItemWidget(drawContext, mainHand.isOf(Items.TRIDENT) ? mainHand : offHand, itemX, itemY); itemX += 22; }
            if (showMiniTotem && (mainHand.isOf(Items.TOTEM_OF_UNDYING) || offHand.isOf(Items.TOTEM_OF_UNDYING))) { drawItemWidget(drawContext, mainHand.isOf(Items.TOTEM_OF_UNDYING) ? mainHand : offHand, itemX, itemY); itemX += 22; }
            if (showMiniPotion && (mainHand.getItem() instanceof net.minecraft.item.PotionItem || offHand.getItem() instanceof net.minecraft.item.PotionItem)) { drawItemWidget(drawContext, mainHand.getItem() instanceof net.minecraft.item.PotionItem ? mainHand : offHand, itemX, itemY); itemX += 22; }
            if (showMiniGoldenApple && (mainHand.isOf(Items.GOLDEN_APPLE) || offHand.isOf(Items.GOLDEN_APPLE))) { drawItemWidget(drawContext, mainHand.isOf(Items.GOLDEN_APPLE) ? mainHand : offHand, itemX, itemY); itemX += 22; }
            if (showMiniPearl && (mainHand.isOf(Items.ENDER_PEARL) || offHand.isOf(Items.ENDER_PEARL))) { drawItemWidget(drawContext, mainHand.isOf(Items.ENDER_PEARL) ? mainHand : offHand, itemX, itemY); itemX += 22; }
            if (showMiniClock && (mainHand.isOf(Items.CLOCK) || offHand.isOf(Items.CLOCK))) { drawItemWidget(drawContext, mainHand.isOf(Items.CLOCK) ? mainHand : offHand, itemX, itemY); itemX += 22; }
            if (showMiniCompass && (mainHand.isOf(Items.COMPASS) || offHand.isOf(Items.COMPASS))) { drawItemWidget(drawContext, mainHand.isOf(Items.COMPASS) ? mainHand : offHand, itemX, itemY); itemX += 22; }
            ItemStack chest = client.player.getEquippedStack(EquipmentSlot.CHEST);
            if (showMiniElytra && chest.isOf(Items.ELYTRA)) { drawItemWidget(drawContext, chest, itemX, itemY); itemX += 22; }
            if (showFlightStatus && (chest.isOf(Items.ELYTRA) && client.player.getVelocity().horizontalLength() > 0.1 && client.player.getVelocity().y > -0.5)) { String flight = "✦ ELYTRA"; drawWidgetText(drawContext, client, flight, itemX, itemY + 4, 0xFF9ED9C0); itemX += client.textRenderer.getWidth(flight) + 8; }
            if (showHeldDurabilityBar && mainHand.isDamageable()) { int pct = (mainHand.getMaxDamage()-mainHand.getDamage())*100/mainHand.getMaxDamage(); int bx=HovaConfig.itemDurabilityCardX<0?screenW/2-45:Math.round(HovaConfig.itemDurabilityCardX*screenW/1920f), by=HovaConfig.itemDurabilityCardY<0?itemY+18:Math.round(HovaConfig.itemDurabilityCardY*screenH/1080f); fillGui(drawContext,bx,by,bx+90,by+3,(HovaConfig.cardBorderColor & 0x00FFFFFF) | 0x55000000); fillGui(drawContext,bx,by,bx+pct*90/100,by+3,HovaConfig.cardAccentColor); }
            if (showArmorDurabilityBars) { int ax=HovaConfig.armorBarsCardX<0?screenW-76:Math.round(HovaConfig.armorBarsCardX*screenW/1920f), ay=HovaConfig.armorBarsCardY<0?screenH-58:Math.round(HovaConfig.armorBarsCardY*screenH/1080f); for (EquipmentSlot slot : new EquipmentSlot[]{EquipmentSlot.HEAD,EquipmentSlot.CHEST,EquipmentSlot.LEGS,EquipmentSlot.FEET}) { ItemStack armor=client.player.getEquippedStack(slot); if(!armor.isEmpty()&&armor.isDamageable()){int pct=(armor.getMaxDamage()-armor.getDamage())*100/armor.getMaxDamage();fillGui(drawContext,ax,ay,ax+64,ay+3,(HovaConfig.cardBorderColor & 0x00FFFFFF) | 0x55000000);fillGui(drawContext,ax,ay,ax+pct*64/100,ay+3,HovaConfig.cardAccentColor);ay+=5;}}}
            if (showEnchantMarker && !mainHand.isEmpty() && mainHand.hasEnchantments()) drawWidgetText(drawContext, client,"✦",client.getWindow().getScaledWidth()/2+12,itemY+4,0xFFFFD75E);
            if (showHotbarItemName && !mainHand.isEmpty()) drawContext.drawCenteredTextWithShadow(client.textRenderer,mainHand.getName().getString(),client.getWindow().getScaledWidth()/2,client.getWindow().getScaledHeight()-72,HovaConfig.cardTextColor);
            if (showEffectIcons) { int ex=effectX, ey=effectY+(showPotionHud?4:0); for (var effect : client.player.getStatusEffects()) { String effectLabel = effect.getEffectType().value().getName().getString(); if (effectLabel.length() > 3) effectLabel = effectLabel.substring(0, 3); drawWidgetText(drawContext, client, effectLabel.toUpperCase(java.util.Locale.ROOT), ex, ey, 0xFFB9D8FF); ey += 12; } }
            if (showUseProgress && client.player.isUsingItem()) { int total=Math.max(1,client.player.getItemUseTimeLeft()+client.player.getItemUseTime());int pct=Math.min(100,Math.max(0,client.player.getItemUseTime())*100/total);int ux=client.getWindow().getScaledWidth()/2-50,uy=client.getWindow().getScaledHeight()/2+30;fillGui(drawContext,ux,uy,ux+100,uy+4,(HovaConfig.cardBorderColor & 0x00FFFFFF) | 0x55000000);fillGui(drawContext,ux,uy,ux+pct,uy+4,HovaConfig.cardAccentColor);}
            if (showOffhandIcon && !offHand.isEmpty()) drawItemWidget(drawContext, offHand,8,client.getWindow().getScaledHeight()-58);

            if (showTotemCounter) {
                int totems = client.player.getInventory().count(Items.TOTEM_OF_UNDYING);
                String totemLine = "TOTEMS: " + totems;
                int tx = client.getWindow().getScaledWidth() - client.textRenderer.getWidth(totemLine) - 8;
                drawWidgetText(drawContext, client, totemLine, tx, 8, 0xFFFFD27A);
            }
            if (showArmorHud) {
                int cardW=70,cardH=48,gap=3,totalW=cardW*4+gap*3;
                int baseX=cardX(HovaConfig.armorCardX<0?-1:Math.round(HovaConfig.armorCardX*screenW/1920f),anchorX(HovaConfig.armorCardPosition,totalW,screenW),totalW,screenW);
                int baseY=cardY(HovaConfig.armorCardY<0?-1:Math.round(HovaConfig.armorCardY*screenH/1080f),anchorY(HovaConfig.armorCardPosition,cardH,screenH),cardH,screenH);
                beginCardScale(drawContext,baseX,baseY,HovaConfig.armorCardScale);
                EquipmentSlot[] slots={EquipmentSlot.FEET,EquipmentSlot.LEGS,EquipmentSlot.CHEST,EquipmentSlot.HEAD};
                String[] labels={"БОТИНКИ","ПОНОЖИ","НАГРУДНИК","ШЛЕМ"};
                for(int i=0;i<slots.length;i++){
                    int px=baseX+i*(cardW+gap);
                    ItemStack piece=client.player.getEquippedStack(slots[i]);
                    neonCard(drawContext,px,baseY,cardW,cardH);
                    drawContext.drawTextWithShadow(client.textRenderer,hudText(labels[i]),px+4,baseY+5,HovaConfig.cardTextColor);
                    if(!piece.isEmpty()){
                        drawContext.drawItem(piece,px+5,baseY+20);
                        int pct=piece.isDamageable()?(piece.getMaxDamage()-piece.getDamage())*100/piece.getMaxDamage():100;
                        String value=pct+"%";
                        drawContext.drawTextWithShadow(client.textRenderer,hudText(value),px+27,baseY+25,pct<25?0xFFFF7777:HovaConfig.cardAccentColor);
                    }else{
                        drawContext.drawText(client.textRenderer,"—",px+8,baseY+25,0xFF718078,false);
                        drawContext.drawText(client.textRenderer,"—%",px+29,baseY+25,0xFF718078,false);
                    }
                }
                endCardScale(drawContext);
            }
            if (showTargetHud && client.crosshairTarget instanceof EntityHitResult hit && hit.getEntity() instanceof LivingEntity target) {
                int tw=196,th=44,tx=cardX(HovaConfig.targetCardX<0?-1:Math.round(HovaConfig.targetCardX*screenW/1920f),anchorX(HovaConfig.targetCardPosition,tw,screenW),tw,screenW),ty=cardY(HovaConfig.targetCardY<0?-1:Math.round(HovaConfig.targetCardY*screenH/1080f),anchorY(HovaConfig.targetCardPosition,th,screenH),th,screenH);
                beginCardScale(drawContext,tx,ty,HovaConfig.targetCardScale);neonCard(drawContext,tx,ty,tw,th);
                float hp=target.getHealth(),mx=target.getMaxHealth();
                drawContext.drawTextWithShadow(client.textRenderer,hudText(target.getName().getString()),tx+9,ty+6,HovaConfig.cardTextColor);
                String hpText=String.format(java.util.Locale.ROOT,"%.1f/%.1f HP",hp,mx);
                drawContext.drawTextWithShadow(client.textRenderer,hudText(hpText),tx+tw-9-client.textRenderer.getWidth(hpText),ty+6,hp<=mx*.3f?0xFFFF7777:HovaConfig.cardAccentColor);
                fillGui(drawContext,tx+9,ty+24,tx+tw-9,ty+29,HovaConfig.cardBorderColor);
                int hpw=(tw-18)*(int)Math.max(0,Math.min(100,hp/mx*100))/100;
                if(hpw>0)fillGui(drawContext,tx+9,ty+24,tx+9+hpw,ty+29,hp<=mx*.3f?0xFFFF6666:HovaConfig.cardAccentColor);
                int armor=target instanceof net.minecraft.entity.player.PlayerEntity playerTarget?armorPercent(playerTarget):0;
                drawContext.drawText(client.textRenderer,"ARMOR "+armor+"%",tx+9,ty+33,HovaConfig.cardAccentColor,false);endCardScale(drawContext);
            }
        });
    }
}
