package com.lifeline.safety;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.ToneGenerator;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;
import android.telephony.TelephonyManager;

import androidx.annotation.Nullable;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.app.ServiceCompat;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Foreground service that keeps the SOS countdown alive while the app is
 * backgrounded or the screen is locked.
 *
 * It is intentionally limited:
 *  - It can only call a saved contact; it never dials a public emergency number.
 *  - It reports "accepted by the telephony stack", never "connected".
 *  - Escalation is scheduled only when PHONE_STATE can be read; otherwise the
 *    service stops after the first call and the app offers the next contact.
 *  - Android can still stop it (force-stop, reboot, battery policy). Lifeline
 *    does not claim otherwise.
 */
public class EmergencySessionService extends Service {

    public static final String ACTION_START = "com.lifeline.safety.action.START";
    public static final String ACTION_STOP = "com.lifeline.safety.action.STOP";
    public static final String ACTION_MUTE = "com.lifeline.safety.action.MUTE";
    public static final String EVENT_SOS = "com.lifeline.safety.event.SOS";

    private static final String CHANNEL_SESSION = "lifeline_sos_session";
    private static final int NOTIFICATION_ID = 4201;

    private static final AtomicBoolean RUNNING = new AtomicBoolean(false);
    private static volatile long deadline = 0L;
    private static volatile boolean callActive = false;
    private static EmergencySessionService instance;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private final List<Contact> contacts = new ArrayList<>();
    private final List<Boolean> attempted = new ArrayList<>();

    private int attemptIndex = 0;
    private boolean autoCall;
    private boolean testMode;
    private boolean alarmSound;
    private boolean vibration;
    private boolean muted;
    private int escalationSeconds = 30;
    private String sessionId = "";
    private String activeContactId = null;

    private ToneGenerator tone;
    private Vibrator vibrator;
    private PowerManager.WakeLock wakeLock;
    private NotificationManager notificationManager;
    private boolean toneHigh = false;
    private boolean foregroundStarted = false;
    private CallStateReceiver phoneStateReceiver;

    public static boolean isRunning() {
        return RUNNING.get();
    }

    public static long countdownEndsAt() {
        return deadline;
    }

    public static boolean isCallActive() {
        return callActive;
    }

    private static class Contact {
        String id;
        String name;
        String phone;

        Contact(String id, String name, String phone) {
            this.id = id;
            this.name = name;
            this.phone = phone;
        }
    }

    @Override
    public void onCreate() {
        super.onCreate();
        instance = this;
        notificationManager = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        createChannels();
        PowerManager power = (PowerManager) getSystemService(Context.POWER_SERVICE);
        if (power != null) {
            wakeLock = power.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "lifeline:sos");
            wakeLock.setReferenceCounted(false);
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            VibratorManager vm = (VibratorManager) getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
            vibrator = vm != null ? vm.getDefaultVibrator() : null;
        } else {
            vibrator = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
        }
        tone = new ToneGenerator(AudioManager.STREAM_ALARM, 90);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent == null || intent.getAction() == null) {
            // A sticky restart with no data cannot be trusted to resume a session.
            stopSelf();
            return START_NOT_STICKY;
        }
        switch (intent.getAction()) {
            case ACTION_START:
                if (!RUNNING.get()) {
                    startSession(intent.getStringExtra("options"));
                }
                return START_STICKY;
            case ACTION_MUTE:
                setMuted(intent.getBooleanExtra("muted", false));
                return START_STICKY;
            case ACTION_STOP:
            default:
                stopSession();
                return START_NOT_STICKY;
        }
    }

    private void startSession(@Nullable String optionsJson) {
        try {            JSONObject options = new JSONObject(optionsJson == null ? "{}" : optionsJson);
            int countdownSeconds = Math.max(0, options.optInt("countdownSeconds", 15));
            autoCall = options.optBoolean("autoCall", false);
            testMode = options.optBoolean("testMode", false);
            alarmSound = options.optBoolean("alarmSound", true);
            vibration = options.optBoolean("vibration", true);
            escalationSeconds = Math.max(5, options.optInt("escalationSeconds", 30));
            sessionId = options.optString("sessionId", "");
            contacts.clear();
            JSONArray array = options.optJSONArray("contacts");
            if (array != null) {
                for (int i = 0; i < array.length(); i++) {
                    JSONObject c = array.optJSONObject(i);
                    if (c == null) continue;
                    String phone = c.optString("phone", "");
                    if (phone.trim().isEmpty()) continue;
                    contacts.add(new Contact(
                            c.optString("id", ""),
                            c.optString("name", "Contact"),
                            phone));
                }
            }
            deadline = System.currentTimeMillis() + (countdownSeconds * 1000L);
            RUNNING.set(true);
            if (wakeLock != null) wakeLock.acquire((countdownSeconds + 600) * 1000L);
            startForegroundWithNotification();
            registerPhoneState();
            if (alarmSound || vibration) startAlarmLoop();
            handler.post(tick);
            emit("session-started");
        } catch (Exception e) {
            stopSelf();
        }
    }

    private void registerPhoneState() {
        if (phoneStateReceiver != null) return;
        phoneStateReceiver = new CallStateReceiver();
        IntentFilter filter = new IntentFilter(TelephonyManager.ACTION_PHONE_STATE_CHANGED);
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                registerReceiver(phoneStateReceiver, filter, Context.RECEIVER_NOT_EXPORTED);
            } else {
                registerReceiver(phoneStateReceiver, filter);
            }
        } catch (SecurityException e) {
            // READ_PHONE_STATE not granted: no call-state reporting, no escalation.
            phoneStateReceiver = null;
        }
    }

    private void unregisterPhoneState() {
        if (phoneStateReceiver == null) return;
        try {
            unregisterReceiver(phoneStateReceiver);
        } catch (IllegalArgumentException ignored) {
            // Already unregistered.
        }
        phoneStateReceiver = null;
    }

    private void startForegroundWithNotification() {        Notification notification = buildNotification();
        int type = 0;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            type = ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE;
        }
        ServiceCompat.startForeground(this, NOTIFICATION_ID, notification, type);
        foregroundStarted = true;
    }

    private Notification buildNotification() {
        Intent open = new Intent(this, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent contentIntent = PendingIntent.getActivity(
                this, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        Intent stopIntent = new Intent(this, EmergencySessionService.class);
        stopIntent.setAction(ACTION_STOP);
        PendingIntent stopPending = PendingIntent.getService(
                this, 1, stopIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        long leftMs = Math.max(0, deadline - System.currentTimeMillis());
        String title = testMode ? "Lifeline test SOS" : "Lifeline SOS active";
        String text;
        if (muted) {
            text = "Alarm silenced. Countdown continues.";
        } else if (leftMs > 0) {
            text = "Calling your contact in " + ((leftMs + 999) / 1000) + " seconds.";
        } else {
            text = callActive ? "Emergency call in progress." : "Countdown finished.";
        }

        return new NotificationCompat.Builder(this, CHANNEL_SESSION)
                .setSmallIcon(android.R.drawable.ic_dialog_alert)
                .setContentTitle(title)
                .setContentText(text)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(text))
                .setPriority(NotificationCompat.PRIORITY_MAX)
                .setCategory(NotificationCompat.CATEGORY_ALARM)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setAutoCancel(false)
                .setContentIntent(contentIntent)
                .setFullScreenIntent(contentIntent, true)
                .addAction(0, "Stop session", stopPending)
                .build();
    }

    private void updateNotification() {
        if (!foregroundStarted) return;
        try {
            NotificationManagerCompat.from(this).notify(NOTIFICATION_ID, buildNotification());
        } catch (SecurityException ignored) {
            // Notifications can be revoked mid-session; the countdown continues.
        }
    }

    private final Runnable tick = new Runnable() {
        @Override
        public void run() {
            if (!RUNNING.get()) return;
            long left = deadline - System.currentTimeMillis();
            if (left <= 0) {
                updateNotification();
                beginCall();
                return;
            }
            updateNotification();
            handler.postDelayed(this, 500);
        }
    };

    /** Start the next contact; only the first call is automatic. */
    private void beginCall() {
        if (attemptIndex >= contacts.size()) {
            updateNotification();
            emit("no-contact");
            handler.removeCallbacks(tick);
            return;
        }
        Contact contact = contacts.get(attemptIndex);
        attempted.add(true);
        activeContactId = contact.id;

        if (testMode) {
            emitAttempt(contact, "simulated");
            attemptIndex++;
            stopAlarm();
            emit("call-simulated");
            updateNotification();
            return;
        }
        if (!autoCall) {
            emitAttempt(contact, "manual");
            stopAlarm();
            emit("call-manual");
            updateNotification();
            return;
        }
        try {
            Intent intent = new Intent(Intent.ACTION_CALL, Uri.parse("tel:" + Uri.encode(contact.phone)));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
            callActive = true;
            emitAttempt(contact, "dialing");
        } catch (SecurityException e) {
            emitAttempt(contact, "failed");
            emit("call-failed");
        } catch (Exception e) {
            emitAttempt(contact, "failed");
            emit("call-failed");
        }
        stopAlarm();
        attemptIndex++;
        updateNotification();
    }

    /** Called by CallStateReceiver. Only real phone state moves this. */
    public static void onPhoneState(String state) {
        EmergencySessionService service = instance;
        if (service == null) return;
        service.handlePhoneState(state);
    }

    private void handlePhoneState(String state) {
        if (!RUNNING.get()) return;
        if ("offhook".equals(state) || "ringing".equals(state)) {
            callActive = true;
            handler.removeCallbacks(escalation);
            emit("call-state");
            updateNotification();
        } else if ("idle".equals(state)) {
            boolean wasActive = callActive;
            callActive = false;
            emit("call-ended");
            updateNotification();
            if (wasActive && !testMode && attemptIndex < contacts.size()) {
                handler.postDelayed(escalation, Math.max(5, escalationSeconds) * 1000L);
            }
        }
    }

    private final Runnable escalation = new Runnable() {
        @Override
        public void run() {
            if (!RUNNING.get() || callActive) return;
            if (attemptIndex < contacts.size()) {
                beginCall();
            }
        }
    };

    private void emitAttempt(Contact contact, String status) {
        Intent intent = new Intent(EVENT_SOS);
        intent.setPackage(getPackageName());
        intent.putExtra("type", "attempt");
        intent.putExtra("status", status);
        intent.putExtra("contactId", contact.id);
        intent.putExtra("name", contact.name);
        sendBroadcast(intent);
    }

    private void emit(String type) {
        Intent intent = new Intent(EVENT_SOS);
        intent.setPackage(getPackageName());
        intent.putExtra("type", type);
        sendBroadcast(intent);
    }

    private void startAlarmLoop() {
        if (alarmSound) {
            toneHigh = false;
            handler.post(beep);
        }
        if (vibration && vibrator != null && vibrator.hasVibrator()) {
            long[] pattern = {0, 400, 200, 400, 600};
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                vibrator.vibrate(VibrationEffect.createWaveform(pattern, 0));
            } else {
                vibrator.vibrate(pattern, 0);
            }
        }
    }

    private final Runnable beep = new Runnable() {
        @Override
        public void run() {
            if (!RUNNING.get() || muted || !alarmSound) return;
            try {
                tone.startTone(toneHigh ? ToneGenerator.TONE_CDMA_ALERT_CALL_GUARD : ToneGenerator.TONE_CDMA_ABBR_ALERT, 350);
            } catch (Exception ignored) {
                // Audio focus can be denied by another app.
            }
            toneHigh = !toneHigh;
            handler.postDelayed(this, 700);
        }
    };

    private void setMuted(boolean value) {
        muted = value;
        if (muted) {
            handler.removeCallbacks(beep);
            if (vibrator != null) vibrator.cancel();
            try {
                tone.stopTone();
            } catch (Exception ignored) {
                // Nothing playing.
            }
        } else {
            startAlarmLoop();
        }
        updateNotification();
    }

    private void stopAlarm() {
        handler.removeCallbacks(beep);
        if (vibrator != null) vibrator.cancel();
        try {
            tone.stopTone();
        } catch (Exception ignored) {
            // Nothing playing.
        }
    }

    private void stopSession() {
        handler.removeCallbacksAndMessages(null);
        stopAlarm();
        RUNNING.set(false);
        deadline = 0L;
        callActive = false;
        instance = null;
        emit("session-stopped");
        if (wakeLock != null && wakeLock.isHeld()) wakeLock.release();
        ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE);
        stopSelf();
    }

    private void createChannels() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O || notificationManager == null) return;
        NotificationChannel channel = new NotificationChannel(
                CHANNEL_SESSION,
                getString(R.string.notification_channel_session),
                NotificationManager.IMPORTANCE_HIGH);
        channel.setDescription(getString(R.string.notification_channel_session_desc));
        channel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        channel.setSound(null, (AudioAttributes) null);
        channel.enableVibration(false);
        channel.setBypassDnd(false);
        notificationManager.createNotificationChannel(channel);
    }

    @Override
    public void onDestroy() {
        handler.removeCallbacksAndMessages(null);
        unregisterPhoneState();
        stopAlarm();
        RUNNING.set(false);
        if (instance == this) instance = null;
        if (wakeLock != null && wakeLock.isHeld()) wakeLock.release();
        if (tone != null) {
            tone.release();
            tone = null;
        }
        super.onDestroy();
    }

    @Nullable
    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
