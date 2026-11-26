package com.lifeline.safety;

import android.Manifest;
import android.app.NotificationManager;
import android.content.BroadcastReceiver;import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;

import androidx.core.app.ActivityCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Native capabilities the web layer is not allowed to fake.
 *
 * Everything here is reported truthfully: `directCall` is only true when
 * CALL_PHONE is granted, and `callState` is only true when READ_PHONE_STATE is
 * granted. The web UI hides or explains the feature otherwise.
 */
@CapacitorPlugin(name = "LifelineNative")
public class LifelineNativePlugin extends Plugin {

    private static final int REQUEST_EMERGENCY_PERMISSIONS = 7301;
    private static final String[] EMERGENCY_PERMISSIONS = {
            Manifest.permission.CALL_PHONE,
            Manifest.permission.READ_PHONE_STATE
    };
    private PluginCall pendingPermissionCall;

    private final BroadcastReceiver eventReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            String action = intent.getAction();
            if (EmergencySessionService.EVENT_SOS.equals(action)) {
                JSObject payload = new JSObject();
                payload.put("type", intent.getStringExtra("type"));
                notifyListeners("sosEvent", payload);
            } else if (CallStateReceiver.EVENT_CALL_STATE.equals(action)) {
                JSObject payload = new JSObject();
                payload.put("state", intent.getStringExtra("state"));
                payload.put("contactId", intent.getStringExtra("contactId"));
                notifyListeners("callState", payload);
            }
        }
    };

    @Override
    public void load() {
        IntentFilter filter = new IntentFilter();
        filter.addAction(EmergencySessionService.EVENT_SOS);
        filter.addAction(CallStateReceiver.EVENT_CALL_STATE);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            getContext().registerReceiver(eventReceiver, filter, Context.RECEIVER_NOT_EXPORTED);
        } else {
            getContext().registerReceiver(eventReceiver, filter);
        }
    }

    @Override
    protected void handleOnDestroy() {
        try {
            getContext().unregisterReceiver(eventReceiver);
        } catch (IllegalArgumentException ignored) {
            // Already unregistered.
        }
        super.handleOnDestroy();
    }

    private boolean granted(String permission) {
        return ContextCompat.checkSelfPermission(getContext(), permission) == PackageManager.PERMISSION_GRANTED;
    }

    @PluginMethod
    public void getCapabilities(PluginCall call) {
        JSObject result = new JSObject();
        result.put("directCall", granted(Manifest.permission.CALL_PHONE));
        result.put("backgroundService", true);
        result.put("notifications", NotificationManagerCompat.from(getContext()).areNotificationsEnabled());
        result.put("callState", granted(Manifest.permission.READ_PHONE_STATE));
        boolean fullScreen = true;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            NotificationManager manager = getContext().getSystemService(NotificationManager.class);
            fullScreen = manager != null && manager.canUseFullScreenIntent();
        }
        result.put("fullScreenNotifications", fullScreen);
        result.put("pluginVersion", "1.0.0");
        call.resolve(result);
    }

    @PluginMethod
    public void requestEmergencyPermissions(PluginCall call) {
        java.util.List<String> missing = new java.util.ArrayList<>();
        if (!granted(Manifest.permission.CALL_PHONE)) missing.add(Manifest.permission.CALL_PHONE);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
                && !granted(Manifest.permission.POST_NOTIFICATIONS)) {
            missing.add(Manifest.permission.POST_NOTIFICATIONS);
        }
        if (!granted(Manifest.permission.READ_PHONE_STATE)) missing.add(Manifest.permission.READ_PHONE_STATE);
        if (missing.isEmpty()) {
            respondPermissions(call);
            return;
        }
        pendingPermissionCall = call;
        ActivityCompat.requestPermissions(
                getActivity(), missing.toArray(new String[0]), REQUEST_EMERGENCY_PERMISSIONS);
    }

    @Override
    public void handleRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.handleRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQUEST_EMERGENCY_PERMISSIONS && pendingPermissionCall != null) {
            respondPermissions(pendingPermissionCall);
            pendingPermissionCall = null;
        }
    }

    private void respondPermissions(PluginCall call) {
        JSObject result = new JSObject();
        result.put("call", granted(Manifest.permission.CALL_PHONE));
        result.put("notifications", NotificationManagerCompat.from(getContext()).areNotificationsEnabled());
        call.resolve(result);
    }

    @PluginMethod
    public void startEmergencySession(PluginCall call) {
        JSObject options = call.getData();
        Intent intent = new Intent(getContext(), EmergencySessionService.class);
        intent.setAction(EmergencySessionService.ACTION_START);
        intent.putExtra("options", options.toString());
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            getContext().startForegroundService(intent);
        } else {
            getContext().startService(intent);
        }
        JSObject result = new JSObject();
        result.put("running", true);
        call.resolve(result);
    }

    @PluginMethod
    public void stopEmergencySession(PluginCall call) {
        Intent intent = new Intent(getContext(), EmergencySessionService.class);
        intent.setAction(EmergencySessionService.ACTION_STOP);
        getContext().startService(intent);
        JSObject result = new JSObject();
        result.put("running", false);
        call.resolve(result);
    }

    @PluginMethod
    public void setAlarmMuted(PluginCall call) {
        Intent intent = new Intent(getContext(), EmergencySessionService.class);
        intent.setAction(EmergencySessionService.ACTION_MUTE);
        intent.putExtra("muted", Boolean.TRUE.equals(call.getBoolean("muted")));
        getContext().startService(intent);
        call.resolve();
    }

    /**
     * ACTION_CALL places the call without a second tap, but only with CALL_PHONE.
     * The result means "the telephony stack accepted the request", never that
     * the call connected — that is reported separately by the call-state receiver.
     */
    @PluginMethod
    public void placeEmergencyCall(PluginCall call) {
        boolean testMode = Boolean.TRUE.equals(call.getBoolean("testMode"));
        JSObject result = new JSObject();
        if (testMode) {
            result.put("placed", false);
            result.put("code", "test-mode");
            result.put("detail", "Test mode is on: the call was simulated and not placed.");
            call.resolve(result);
            return;
        }
        String phone = call.getString("phone", "");
        if (phone == null || phone.trim().isEmpty()) {
            result.put("placed", false);
            result.put("code", "no-number");
            result.put("detail", "No phone number was provided.");
            call.resolve(result);
            return;
        }
        if (!granted(Manifest.permission.CALL_PHONE)) {
            result.put("placed", false);
            result.put("code", "permission-denied");
            result.put("detail", "The CALL_PHONE permission is not granted.");
            call.resolve(result);
            return;
        }
        try {
            Intent intent = new Intent(Intent.ACTION_CALL, Uri.parse("tel:" + Uri.encode(phone)));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            result.put("placed", true);
            result.put("detail", "The phone app accepted the call request. Connection is not guaranteed.");
            call.resolve(result);
        } catch (SecurityException e) {
            result.put("placed", false);
            result.put("code", "security-exception");
            result.put("detail", e.getMessage());
            call.resolve(result);
        } catch (Exception e) {
            result.put("placed", false);
            result.put("code", "call-failed");
            result.put("detail", e.getMessage());
            call.resolve(result);
        }
    }

    @PluginMethod
    public void endEmergencyCall(PluginCall call) {
        // Ending someone else's call needs ANSWER_PHONE_CALLS or the default
        // dialer role. Neither is requested: Lifeline must not claim it can hang
        // up. The person ends the call in the phone app.
        JSObject result = new JSObject();
        result.put("ended", false);
        result.put("code", "not-supported");
        call.resolve(result);
    }

    @PluginMethod
    public void getStatus(PluginCall call) {
        JSObject result = new JSObject();
        result.put("running", EmergencySessionService.isRunning());
        result.put("countdownEndsAt", EmergencySessionService.countdownEndsAt());
        result.put("callActive", EmergencySessionService.isCallActive());
        call.resolve(result);
    }

    @PluginMethod
    public void openFullScreenSettings(PluginCall call) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            try {
                Intent intent = new Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT,
                        Uri.parse("package:" + getContext().getPackageName()));
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(intent);
            } catch (Exception ignored) {
                // The OEM may not expose this screen.
            }
        }
        call.resolve();
    }

    @PluginMethod
    public void isIgnoringBatteryOptimizations(PluginCall call) {
        PowerManager power = (PowerManager) getContext().getSystemService(Context.POWER_SERVICE);
        JSObject result = new JSObject();
        result.put("ignoring", power != null && power.isIgnoringBatteryOptimizations(getContext().getPackageName()));
        call.resolve(result);
    }

    @PluginMethod
    public void requestIgnoreBatteryOptimizations(PluginCall call) {
        // Only shown when the person asks; Android may refuse.
        try {
            Intent intent = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS,
                    Uri.parse("package:" + getContext().getPackageName()));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
        } catch (Exception ignored) {
            // Not available on this OEM build.
        }
        call.resolve();
    }
}
