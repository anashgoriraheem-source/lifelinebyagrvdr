package com.lifeline.safety;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.telephony.TelephonyManager;

/**
 * Forwards real phone state to the session service and the plugin.
 *
 * Reading PHONE_STATE needs READ_PHONE_STATE. Without it this receiver is a
 * no-op, which is why the UI reports "this device cannot confirm whether a call
 * connected" instead of assuming it did.
 */
public class CallStateReceiver extends BroadcastReceiver {

    public static final String EVENT_CALL_STATE = "com.lifeline.safety.event.CALL_STATE";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null || !TelephonyManager.ACTION_PHONE_STATE_CHANGED.equals(intent.getAction())) {
            return;
        }
        String state;
        try {
            state = intent.getStringExtra(TelephonyManager.EXTRA_STATE);
        } catch (SecurityException e) {
            return;
        }
        if (state == null) return;
        String mapped;
        switch (state) {
            case TelephonyManager.EXTRA_STATE_RINGING:
                mapped = "ringing";
                break;
            case TelephonyManager.EXTRA_STATE_OFFHOOK:
                mapped = "offhook";
                break;
            case TelephonyManager.EXTRA_STATE_IDLE:
                mapped = "idle";
                break;
            default:
                mapped = state.toLowerCase();
        }

        EmergencySessionService.onPhoneState(mapped);

        Intent update = new Intent(EVENT_CALL_STATE);
        update.setPackage(context.getPackageName());
        update.putExtra("state", mapped);
        context.sendBroadcast(update);
    }
}
