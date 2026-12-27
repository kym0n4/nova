package team.lineteam.hova;

import net.fabricmc.fabric.api.client.rendering.v1.HudRenderCallback;
import net.minecraft.client.MinecraftClient;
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

    private static void drawKey(net.minecraft.client.gui.DrawContext context, MinecraftClient client, String label, int x, int y, int key, long handle) {
        boolean down = org.lwjgl.glfw.GLFW.glfwGetKey(handle, key) == org.lwjgl.glfw.GLFW.GLFW_PRESS;
        int color = down ? 0xFF72E6A1 : 0xFFB8C7BD;
        int width = Math.max(20, client.textRenderer.getWidth(label) + 8);
        context.fill(x, y, x + width, y + 17, down ? 0xCC244A35 : 0xAA101812);
        context.drawCenteredTextWithShadow(client.textRenderer, label, x + width / 2, y + 4, color);
    }

    private static void drawFpsWidget(net.minecraft.client.gui.DrawContext context, MinecraftClient client, int x, int y) {
        int fps = client.getCurrentFps();
        String value = Integer.toString(fps);
        String label = HovaConfig.fpsShowLabel ? "FPS" : "";
        String icon = HovaConfig.fpsShowIcon ? "✦ " : "";
        int valueColor = fps >= 120 ? 0xFF72E6A1 : fps >= 60 ? 0xFFB7E58B : 0xFFFFC477;
        if (HovaConfig.fpsStyle == 0) {
            context.drawTextWithShadow(client.textRenderer, icon + (label.isEmpty() ? "" : label + " ") + value, x, y, valueColor);
            return;
        }
        String prefix = icon + (label.isEmpty() ? "" : label + " ");
        int width = client.textRenderer.getWidth(prefix) + client.textRenderer.getWidth(value) + 18;
        int height = 20;
        int bg = HovaConfig.fpsStyle == 2 ? 0xDD14251B : 0xBB0B120E;
        context.fill(x, y, x + width, y + height, bg);
        context.fill(x, y, x + width, y + 1, 0xFF72E6A1);
        context.fill(x, y + height - 1, x + width, y + height, 0xFF315B40);
        context.fill(x, y, x + 1, y + height, 0xFF72E6A1);
        context.fill(x + width - 1, y, x + width, y + height, 0xFF315B40);
        context.fill(x + 5, y + 5, x + 7, y + 15, valueColor);
        context.drawTextWithShadow(client.textRenderer, prefix, x + 11, y + 6, 0xFFB8C7BD);
        int valueX = x + 11 + client.textRenderer.getWidth(prefix);
        context.drawTextWithShadow(client.textRenderer, value, valueX, y + 6, valueColor);
        if (HovaConfig.fpsStyle == 3) context.fill(x + width - 4, y + 4, x + width - 2, y + 16, 0xFF72E6A1);
    }

    @SuppressWarnings("deprecation")
    public static void register() {
        HudRenderCallback.EVENT.register((drawContext, tickCounter) -> {
            MinecraftClient client = MinecraftClient.getInstance();
            if (client.player == null || client.options.hudHidden) return;
            int x = 8, y = 8;
            if (showFps) {
                drawFpsWidget(drawContext, client, x, y);
                y += HovaConfig.fpsStyle == 0 ? 12 : 24;
            }
            if (HovaConfig.showTimeWidget && HovaConfig.timeOverrideEnabled) {
                String timeLabel = HovaConfig.localNight ? "NIGHT" : "DAY";
                int width = client.textRenderer.getWidth(timeLabel) + 28;
                drawContext.fill(x, y, x + width, y + 20, 0xCC0B120E);
                drawContext.fill(x, y, x + width, y + 1, 0xFF72E6A1);
                drawContext.fill(x, y + 19, x + width, y + 20, 0xFF315B40);
                drawContext.fill(x, y, x + 1, y + 20, 0xFF72E6A1);
                drawContext.fill(x + width - 1, y, x + width, y + 20, 0xFF315B40);
                drawContext.drawTextWithShadow(client.textRenderer, "☼ " + timeLabel, x + 7, y + 6, 0xFFB8EFCB);
                y += 24;
            }
            if (showPing && client.getNetworkHandler() != null) {
                PlayerListEntry entry = client.getNetworkHandler().getPlayerListEntry(client.player.getUuid());
                if (entry != null) {
                    drawContext.drawTextWithShadow(client.textRenderer, "PING: " + entry.getLatency() + " ms", x, y, 0xFFE0E8E2);
                    y += 12;
                }
            }
            if (showCoordinates) {
                BlockPos pos = client.player.getBlockPos();
                drawContext.drawTextWithShadow(client.textRenderer, "XYZ: " + pos.getX() + " / " + pos.getY() + " / " + pos.getZ(), x, y, 0xFFE0E8E2);
                y += 12;
            }
            if (showHealth) {
                float health = client.player.getHealth();
                float maxHealth = client.player.getMaxHealth();
                drawContext.drawTextWithShadow(client.textRenderer,
                    String.format(java.util.Locale.ROOT, "HEALTH: %.1f / %.1f", health, maxHealth),
                    x, y, health <= maxHealth * 0.3f ? 0xFFFF7777 : 0xFFFF8A8A);
                y += 12;
            }
            if (showHunger) {
                int food = client.player.getHungerManager().getFoodLevel();
                drawContext.drawTextWithShadow(client.textRenderer, "HUNGER: " + food + "/20", x, y,
                    food <= 6 ? 0xFFFF7777 : 0xFFFFD27A);
                y += 12;
            }
            if (showSpeed) {
                double speed = client.player.getVelocity().horizontalLength() * 20.0;
                drawContext.drawTextWithShadow(client.textRenderer,
                    String.format(java.util.Locale.ROOT, "SPEED: %.2f m/s", speed), x, y, 0xFFB9D8FF);
                y += 12;
            }
            if (showDirection) {
                String direction = client.player.getHorizontalFacing().asString().toUpperCase(java.util.Locale.ROOT);
                drawContext.drawTextWithShadow(client.textRenderer, "FACING: " + direction, x, y, 0xFFE0E8E2);
                y += 12;
            }
            if (showWorldClock && client.world != null) {
                long dayTicks = Math.floorMod(client.world.getTimeOfDay(), 24000L);
                int hour = (int) ((dayTicks / 1000L + 6L) % 24L);
                int minute = (int) ((dayTicks % 1000L) * 60L / 1000L);
                drawContext.drawTextWithShadow(client.textRenderer,
                    String.format(java.util.Locale.ROOT, "TIME: %02d:%02d", hour, minute), x, y, 0xFFFFD27A);
                y += 12;
            }
            if (showPotionHud) {
                int shown = 0;
                for (var effect : client.player.getStatusEffects()) {
                    if (shown >= 5) break;
                    String effectName = effect.getEffectType().value().getName().getString();
                    int totalSeconds = Math.max(0, effect.getDuration()) / 20;
                    String duration = String.format(java.util.Locale.ROOT, "%d:%02d", totalSeconds / 60, totalSeconds % 60);
                    drawContext.drawTextWithShadow(client.textRenderer,
                        effectName + " " + duration, x, y, 0xFFB9D8FF);
                    y += 12;
                    shown++;
                }
            }
            if (showExperience) {
                String xpLine = "LEVEL: " + client.player.experienceLevel + "  XP: " + Math.round(client.player.experienceProgress * 100) + "%";
                drawContext.drawTextWithShadow(client.textRenderer, xpLine, x, y, 0xFF7CFF7C);
                y += 12;
            }
            if (showHeldItem) {
                ItemStack held = client.player.getMainHandStack();
                String heldLine = held.isEmpty() ? "HAND: EMPTY" : "HAND: " + held.getName().getString() + (held.isDamageable() ? " " + ((held.getMaxDamage() - held.getDamage()) * 100 / held.getMaxDamage()) + "%" : "");
                drawContext.drawTextWithShadow(client.textRenderer, heldLine, x, y, 0xFFE0E8E2);
                y += 12;
            }
            if (showBiome && client.world != null) {
                String biome = client.world.getBiome(client.player.getBlockPos()).getKey()
                    .map(key -> key.getValue().getPath()).orElse("unknown");
                drawContext.drawTextWithShadow(client.textRenderer, "BIOME: " + biome, x, y, 0xFF9ED9C0);
                y += 12;
            }
            if (showDimension && client.world != null) {
                String dimension = client.world.getRegistryKey().getValue().getPath().toUpperCase(java.util.Locale.ROOT);
                drawContext.drawTextWithShadow(client.textRenderer, "DIMENSION: " + dimension, x, y, 0xFF9ED9C0);
                y += 12;
            }
            if (showNear && !HovaConfig.fpsBoost && client.world != null) {
                int nearby = 0;
                drawContext.drawTextWithShadow(client.textRenderer, "NEARBY PLAYERS:", x, y, 0xFFFFD27A);
                y += 12;
                for (var other : client.world.getPlayers()) {
                    if (other == client.player || other.isSpectator()) continue;
                    double distance = client.player.distanceTo(other);
                    if (distance > 64.0) continue;
                    String nearLine = other.getName().getString() + "  " + String.format(java.util.Locale.ROOT, "%.1fm", distance);
                    drawContext.drawTextWithShadow(client.textRenderer, nearLine, x, y, 0xFFE0E8E2);
                    y += 12;
                    if (++nearby >= 5) break;
                }
                if (nearby == 0) {
                    drawContext.drawTextWithShadow(client.textRenderer, "No players within 64m", x, y, 0xFF9AA79F);
                    y += 12;
                }
            }
            if (showKeystrokes || showCompass || showCps) {
                int rightX = client.getWindow().getScaledWidth() - 92;
                int rightY = 28;
                long handle = client.getWindow().getHandle();
                if (showKeystrokes) {
                    drawKey(drawContext, client, "W", rightX + 22, rightY, org.lwjgl.glfw.GLFW.GLFW_KEY_W, handle);
                    drawKey(drawContext, client, "A", rightX, rightY + 20, org.lwjgl.glfw.GLFW.GLFW_KEY_A, handle);
                    drawKey(drawContext, client, "S", rightX + 22, rightY + 20, org.lwjgl.glfw.GLFW.GLFW_KEY_S, handle);
                    drawKey(drawContext, client, "D", rightX + 44, rightY + 20, org.lwjgl.glfw.GLFW.GLFW_KEY_D, handle);
                    drawKey(drawContext, client, "SPACE", rightX, rightY + 40, org.lwjgl.glfw.GLFW.GLFW_KEY_SPACE, handle);
                    drawKey(drawContext, client, "SHIFT", rightX + 48, rightY + 40, org.lwjgl.glfw.GLFW.GLFW_KEY_LEFT_SHIFT, handle);
                    rightY += 66;
                }
                if (showCompass) {
                    String compass = "COMPASS: " + client.player.getHorizontalFacing().asString().toUpperCase(java.util.Locale.ROOT) + " / " + Math.round(client.player.getYaw()) + "°";
                    drawContext.drawTextWithShadow(client.textRenderer, compass, rightX - 8, rightY, 0xFF9ED9C0);
                    rightY += 14;
                }
                if (showCps) {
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
                    drawContext.drawTextWithShadow(client.textRenderer, "CPS: " + leftCps + " | " + rightCps, rightX - 8, rightY, 0xFFFFD27A);
                }
            }

            if (client.world != null) {
                BlockPos playerPos = client.player.getBlockPos();
                if (showYawPitch) { drawContext.drawTextWithShadow(client.textRenderer, String.format(java.util.Locale.ROOT, "YAW/PITCH: %.1f / %.1f", client.player.getYaw(), client.player.getPitch()), x, y, 0xFFB9D8FF); y += 12; }
                if (showChunkCoords) { var chunk = client.player.getChunkPos(); drawContext.drawTextWithShadow(client.textRenderer, "CHUNK: " + chunk.x + " / " + chunk.z, x, y, 0xFFB9D8FF); y += 12; }
                if (showDayCount) { drawContext.drawTextWithShadow(client.textRenderer, "DAY: " + (client.world.getTimeOfDay() / 24000L + 1L), x, y, 0xFFFFD27A); y += 12; }
                if (showMoonPhase) { drawContext.drawTextWithShadow(client.textRenderer, "MOON PHASE: " + (int) ((client.world.getTimeOfDay() / 24000L) % 8L), x, y, 0xFFFFD27A); y += 12; }
                if (showWeather) { String weather = client.world.isThundering() ? "THUNDER" : client.world.isRaining() ? "RAIN" : "CLEAR"; drawContext.drawTextWithShadow(client.textRenderer, "WEATHER: " + weather, x, y, 0xFF9ED9C0); y += 12; }
                if (showLightLevel) { drawContext.drawTextWithShadow(client.textRenderer, "LIGHT: " + client.world.getLightLevel(playerPos), x, y, 0xFFFFD27A); y += 12; }
                if (showSkyLight) { drawContext.drawTextWithShadow(client.textRenderer, "SKY LIGHT: " + client.world.getLightLevel(net.minecraft.world.LightType.SKY, playerPos), x, y, 0xFFFFD27A); y += 12; }
                if (showBlockLight) { drawContext.drawTextWithShadow(client.textRenderer, "BLOCK LIGHT: " + client.world.getLightLevel(net.minecraft.world.LightType.BLOCK, playerPos), x, y, 0xFFFFD27A); y += 12; }
                if (showTargetBlock && client.crosshairTarget instanceof net.minecraft.util.hit.BlockHitResult blockHit) { String blockName = client.world.getBlockState(blockHit.getBlockPos()).getBlock().getName().getString(); drawContext.drawTextWithShadow(client.textRenderer, "BLOCK: " + blockName, x, y, 0xFFB9D8FF); y += 12; }
                if (showTargetDistance && client.crosshairTarget != null) { double d = Math.sqrt(client.player.squaredDistanceTo(client.crosshairTarget.getPos())); drawContext.drawTextWithShadow(client.textRenderer, String.format(java.util.Locale.ROOT, "TARGET DIST: %.1fm", d), x, y, 0xFFB9D8FF); y += 12; }
                if (showOffhand) { ItemStack off = client.player.getOffHandStack(); drawContext.drawTextWithShadow(client.textRenderer, "OFFHAND: " + (off.isEmpty() ? "EMPTY" : off.getName().getString()), x, y, 0xFFE0E8E2); y += 12; }
                if (showHotbarSlot) { drawContext.drawTextWithShadow(client.textRenderer, "HOTBAR SLOT: " + (client.player.getInventory().getSelectedSlot() + 1), x, y, 0xFFE0E8E2); y += 12; }
                if (showEmptySlots) { drawContext.drawTextWithShadow(client.textRenderer, "EMPTY SLOTS: " + java.util.stream.IntStream.range(0, 36).filter(i -> client.player.getInventory().getStack(i).isEmpty()).count(), x, y, 0xFFE0E8E2); y += 12; }
                if (showArmorAverage) { int total = 0, count = 0; for (EquipmentSlot slot : new EquipmentSlot[]{EquipmentSlot.HEAD, EquipmentSlot.CHEST, EquipmentSlot.LEGS, EquipmentSlot.FEET}) { ItemStack a = client.player.getEquippedStack(slot); if (!a.isEmpty()) { total += a.isDamageable() ? (a.getMaxDamage()-a.getDamage())*100/a.getMaxDamage() : 100; count++; } } drawContext.drawTextWithShadow(client.textRenderer, "ARMOR AVG: " + (count == 0 ? 0 : total/count) + "%", x, y, 0xFFE0E8E2); y += 12; }
                if (showEffectCount) { drawContext.drawTextWithShadow(client.textRenderer, "ACTIVE EFFECTS: " + client.player.getStatusEffects().size(), x, y, 0xFFB9D8FF); y += 12; }
                if (showNearbyEntities && !HovaConfig.fpsBoost) { int count = client.world.getEntitiesByClass(net.minecraft.entity.Entity.class, client.player.getBoundingBox().expand(16.0), e -> e != client.player).size(); drawContext.drawTextWithShadow(client.textRenderer, "ENTITIES (16M): " + count, x, y, 0xFFB9D8FF); y += 12; }
                if (showNearbyMobs && !HovaConfig.fpsBoost) { int count = client.world.getEntitiesByClass(net.minecraft.entity.mob.MobEntity.class, client.player.getBoundingBox().expand(32.0), e -> true).size(); drawContext.drawTextWithShadow(client.textRenderer, "MOBS (32M): " + count, x, y, 0xFFB9D8FF); y += 12; }
                if (showDroppedItems && !HovaConfig.fpsBoost) { int count = client.world.getEntitiesByClass(net.minecraft.entity.ItemEntity.class, client.player.getBoundingBox().expand(16.0), e -> true).size(); drawContext.drawTextWithShadow(client.textRenderer, "DROPPED ITEMS: " + count, x, y, 0xFFB9D8FF); y += 12; }
                if (showBiomeTemp) { float temp = client.world.getBiome(playerPos).value().getTemperature(); drawContext.drawTextWithShadow(client.textRenderer, String.format(java.util.Locale.ROOT, "BIOME TEMP: %.2f", temp), x, y, 0xFF9ED9C0); y += 12; }
                if (showBlockBelow) { String below = client.world.getBlockState(playerPos.down()).getBlock().getName().getString(); drawContext.drawTextWithShadow(client.textRenderer, "UNDERFOOT: " + below, x, y, 0xFF9ED9C0); y += 12; }
            }

            int itemY = client.getWindow().getScaledHeight() - 58;
            int itemX = client.getWindow().getScaledWidth() / 2 - 90;
            ItemStack mainHand = client.player.getMainHandStack();
            ItemStack offHand = client.player.getOffHandStack();
            if (showMiniSword && mainHand.getItem().toString().toLowerCase(java.util.Locale.ROOT).contains("sword")) { drawContext.drawItem(mainHand, itemX, itemY); itemX += 22; }
            if (showMiniShield && (mainHand.isOf(Items.SHIELD) || offHand.isOf(Items.SHIELD))) { drawContext.drawItem(mainHand.isOf(Items.SHIELD) ? mainHand : offHand, itemX, itemY); itemX += 22; }
            if (showMiniBow && (mainHand.isOf(Items.BOW) || offHand.isOf(Items.BOW))) { drawContext.drawItem(mainHand.isOf(Items.BOW) ? mainHand : offHand, itemX, itemY); itemX += 22; }
            if (showMiniCrossbow && (mainHand.isOf(Items.CROSSBOW) || offHand.isOf(Items.CROSSBOW))) { drawContext.drawItem(mainHand.isOf(Items.CROSSBOW) ? mainHand : offHand, itemX, itemY); itemX += 22; }
            if (showMiniTrident && (mainHand.isOf(Items.TRIDENT) || offHand.isOf(Items.TRIDENT))) { drawContext.drawItem(mainHand.isOf(Items.TRIDENT) ? mainHand : offHand, itemX, itemY); itemX += 22; }
            if (showMiniTotem && (mainHand.isOf(Items.TOTEM_OF_UNDYING) || offHand.isOf(Items.TOTEM_OF_UNDYING))) { drawContext.drawItem(mainHand.isOf(Items.TOTEM_OF_UNDYING) ? mainHand : offHand, itemX, itemY); itemX += 22; }
            if (showMiniPotion && (mainHand.getItem() instanceof net.minecraft.item.PotionItem || offHand.getItem() instanceof net.minecraft.item.PotionItem)) { drawContext.drawItem(mainHand.getItem() instanceof net.minecraft.item.PotionItem ? mainHand : offHand, itemX, itemY); itemX += 22; }
            if (showMiniGoldenApple && (mainHand.isOf(Items.GOLDEN_APPLE) || offHand.isOf(Items.GOLDEN_APPLE))) { drawContext.drawItem(mainHand.isOf(Items.GOLDEN_APPLE) ? mainHand : offHand, itemX, itemY); itemX += 22; }
            if (showMiniPearl && (mainHand.isOf(Items.ENDER_PEARL) || offHand.isOf(Items.ENDER_PEARL))) { drawContext.drawItem(mainHand.isOf(Items.ENDER_PEARL) ? mainHand : offHand, itemX, itemY); itemX += 22; }
            if (showMiniClock && (mainHand.isOf(Items.CLOCK) || offHand.isOf(Items.CLOCK))) { drawContext.drawItem(mainHand.isOf(Items.CLOCK) ? mainHand : offHand, itemX, itemY); itemX += 22; }
            if (showMiniCompass && (mainHand.isOf(Items.COMPASS) || offHand.isOf(Items.COMPASS))) { drawContext.drawItem(mainHand.isOf(Items.COMPASS) ? mainHand : offHand, itemX, itemY); itemX += 22; }
            ItemStack chest = client.player.getEquippedStack(EquipmentSlot.CHEST);
            if (showMiniElytra && chest.isOf(Items.ELYTRA)) { drawContext.drawItem(chest, itemX, itemY); itemX += 22; }
            if (showFlightStatus && (chest.isOf(Items.ELYTRA) && client.player.getVelocity().horizontalLength() > 0.1 && client.player.getVelocity().y > -0.5)) { String flight = "✦ ELYTRA"; drawContext.drawTextWithShadow(client.textRenderer, flight, itemX, itemY + 4, 0xFF9ED9C0); itemX += client.textRenderer.getWidth(flight) + 8; }
            if (showHeldDurabilityBar && mainHand.isDamageable()) { int pct = (mainHand.getMaxDamage()-mainHand.getDamage())*100/mainHand.getMaxDamage(); int bx=client.getWindow().getScaledWidth()/2-45, by=itemY+18; drawContext.fill(bx,by,bx+90,by+3,0xAA202820); drawContext.fill(bx,by,bx+pct*90/100,by+3,pct<20?0xFFFF5555:0xFF72E6A1); }
            if (showArmorDurabilityBars) { int ax=client.getWindow().getScaledWidth()-76, ay=client.getWindow().getScaledHeight()-58; for (EquipmentSlot slot : new EquipmentSlot[]{EquipmentSlot.HEAD,EquipmentSlot.CHEST,EquipmentSlot.LEGS,EquipmentSlot.FEET}) { ItemStack armor=client.player.getEquippedStack(slot); if(!armor.isEmpty()&&armor.isDamageable()){int pct=(armor.getMaxDamage()-armor.getDamage())*100/armor.getMaxDamage();drawContext.fill(ax,ay,ax+64,ay+3,0xAA202820);drawContext.fill(ax,ay,ax+pct*64/100,ay+3,pct<20?0xFFFF5555:0xFF72E6A1);ay+=5;}}}
            if (showEnchantMarker && !mainHand.isEmpty() && mainHand.hasEnchantments()) drawContext.drawTextWithShadow(client.textRenderer,"✦",client.getWindow().getScaledWidth()/2+12,itemY+4,0xFFFFD75E);
            if (showHotbarItemName && !mainHand.isEmpty()) drawContext.drawCenteredTextWithShadow(client.textRenderer,mainHand.getName().getString(),client.getWindow().getScaledWidth()/2,client.getWindow().getScaledHeight()-72,0xFFEAF2EC);
            if (showEffectIcons) { int ex=8, ey=client.getWindow().getScaledHeight()/2-40; for (var effect : client.player.getStatusEffects()) { String effectLabel = effect.getEffectType().value().getName().getString(); if (effectLabel.length() > 3) effectLabel = effectLabel.substring(0, 3); drawContext.drawTextWithShadow(client.textRenderer, effectLabel.toUpperCase(java.util.Locale.ROOT), ex, ey, 0xFFB9D8FF); ey += 12; } }
            if (showUseProgress && client.player.isUsingItem()) { int total=Math.max(1,client.player.getItemUseTimeLeft()+client.player.getItemUseTime());int pct=Math.min(100,Math.max(0,client.player.getItemUseTime())*100/total);int ux=client.getWindow().getScaledWidth()/2-50,uy=client.getWindow().getScaledHeight()/2+30;drawContext.fill(ux,uy,ux+100,uy+4,0xAA202820);drawContext.fill(ux,uy,ux+pct,uy+4,0xFF72E6A1);}
            if (showOffhandIcon && !offHand.isEmpty()) drawContext.drawItem(offHand,8,client.getWindow().getScaledHeight()-58);

            if (showTotemCounter) {
                int totems = client.player.getInventory().count(Items.TOTEM_OF_UNDYING);
                String totemLine = "TOTEMS: " + totems;
                int tx = client.getWindow().getScaledWidth() - client.textRenderer.getWidth(totemLine) - 8;
                drawContext.drawTextWithShadow(client.textRenderer, totemLine, tx, 8, 0xFFFFD27A);
            }
            if (showArmorHud) {
                int armorY = client.getWindow().getScaledHeight() - 38;
                int armorX = 8;
                EquipmentSlot[] armorSlots = {
                    EquipmentSlot.HEAD, EquipmentSlot.CHEST, EquipmentSlot.LEGS, EquipmentSlot.FEET
                };
                for (EquipmentSlot slot : armorSlots) {
                    ItemStack stack = client.player.getEquippedStack(slot);
                    if (!stack.isEmpty()) {
                        int remaining = stack.isDamageable() ? stack.getMaxDamage() - stack.getDamage() : 100;
                        int percent = stack.isDamageable() ? remaining * 100 / stack.getMaxDamage() : 100;
                        drawContext.drawTextWithShadow(client.textRenderer,
                            stack.getName().getString() + " " + percent + "%", armorX, armorY, percent < 25 ? 0xFFFF7777 : 0xFFE0E8E2);
                        armorY -= 12;
                    }
                }
            }
            if (showTargetHud && client.crosshairTarget instanceof EntityHitResult hit && hit.getEntity() instanceof LivingEntity target) {
                float health = target.getHealth();
                float maxHealth = target.getMaxHealth();
                String name = target.getName().getString();
                String line = name + "  " + String.format(java.util.Locale.ROOT, "%.1f", health) + "/" + String.format(java.util.Locale.ROOT, "%.1f", maxHealth) + " HP";
                int targetX = client.getWindow().getScaledWidth() / 2 + 12;
                int targetY = client.getWindow().getScaledHeight() / 2 + 12;
                drawContext.fill(targetX - 4, targetY - 4, targetX + client.textRenderer.getWidth(line) + 4, targetY + 13, 0xAA101812);
                drawContext.drawTextWithShadow(client.textRenderer, line, targetX, targetY, health <= maxHealth * 0.3f ? 0xFFFF7777 : 0xFF72E6A1);
            }
        });
    }
}
