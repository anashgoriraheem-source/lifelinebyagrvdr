package com.lifeline.safety;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

/**
 * The WebView host.
 *
 * The SOS plugin and its foreground service live in this package; the web app
 * only ever talks to them through the Capacitor bridge (`window.Capacitor`),
 * which does not exist in a normal browser.
 */
public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(LifelineNativePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
