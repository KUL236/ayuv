import { useState, useCallback, useRef, useEffect } from "react";
import { getWatchConnection, saveWatchConnection, clearWatchConnection } from "../lib/heartRateStorage";
import { addHeartRateLog } from "../lib/api/heartRateApi";

// Standard Bluetooth GATT Heart Rate Service/Characteristic UUIDs.
// This works with any BLE device that exposes the standard Heart Rate
// Service (most smartwatches/chest straps do), playing the same role
// Android's Health Connect would for a native app reading watch data.
const HEART_RATE_SERVICE = "heart_rate";
const HEART_RATE_MEASUREMENT_CHARACTERISTIC = "heart_rate_measurement";

/**
 * @typedef {"idle"|"requesting"|"connecting"|"connected"|"disconnected"|"unsupported"|"error"} WatchStatus
 */

function parseHeartRateValue(dataView) {
  // Per Bluetooth GATT spec: first byte's bit 0 indicates 8-bit vs 16-bit value.
  const flags = dataView.getUint8(0);
  const is16Bit = flags & 0x1;
  return is16Bit ? dataView.getUint16(1, /* littleEndian */ true) : dataView.getUint8(1);
}

export function useSmartWatch(userId) {
  const [status, setStatus] = useState("idle");
  const [errorMessage, setErrorMessage] = useState(null);
  const [connection, setConnection] = useState(() => getWatchConnection());
  const [latestReading, setLatestReading] = useState(null);

  const deviceRef = useRef(null);
  const characteristicRef = useRef(null);

  const isBluetoothSupported = typeof navigator !== "undefined" && !!navigator.bluetooth;

  const handleDisconnected = useCallback(() => {
    setStatus("disconnected");
    const updated = saveWatchConnection({
      ...getWatchConnection(),
      connected: false,
    });
    setConnection(updated);
  }, []);

  const handleHeartRateNotification = useCallback(async (event) => {
    const value = parseHeartRateValue(event.target.value);
    if (!value || value <= 0 || value > 250) return; // ignore implausible/noise readings
    if (!userId) return;

    try {
      const entry = await addHeartRateLog(userId, {
        bpm: value,
        source: "watch",
        deviceName: deviceRef.current?.name || "Smart Watch",
      });
      setLatestReading(entry);

      const updated = saveWatchConnection({
        ...getWatchConnection(),
        lastSyncAt: entry.logged_at,
      });
      setConnection(updated);
    } catch {
      // Don't surface a connection-level error for a single missed reading —
      // the next BLE notification will simply try again.
    }
  }, [userId]);

  const connect = useCallback(async () => {
    setErrorMessage(null);

    if (!isBluetoothSupported) {
      setStatus("unsupported");
      setErrorMessage(
        "Web Bluetooth isn't available in this browser. Try Chrome on Android, or open this app from a Bluetooth-enabled device."
      );
      return;
    }

    setStatus("requesting");
    try {
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ services: [HEART_RATE_SERVICE] }],
      });
      deviceRef.current = device;

      setStatus("connecting");
      device.addEventListener("gattserverdisconnected", handleDisconnected);

      const server = await device.gatt.connect();
      const service = await server.getPrimaryService(HEART_RATE_SERVICE);
      const characteristic = await service.getCharacteristic(HEART_RATE_MEASUREMENT_CHARACTERISTIC);
      characteristicRef.current = characteristic;

      await characteristic.startNotifications();
      characteristic.addEventListener("characteristicvaluechanged", handleHeartRateNotification);

      const newConnection = saveWatchConnection({
        connected: true,
        deviceName: device.name || "Smart Watch",
        deviceId: device.id,
        connectedAt: new Date().toISOString(),
        lastSyncAt: null,
      });
      setConnection(newConnection);
      setStatus("connected");
    } catch (err) {
      if (err?.name === "NotFoundError") {
        // User cancelled the device picker — not a real error.
        setStatus("idle");
        return;
      }
      setStatus("error");
      setErrorMessage(
        err?.message || "Couldn't connect to the smartwatch. Make sure Bluetooth is on and the device is nearby."
      );
    }
  }, [isBluetoothSupported, handleDisconnected, handleHeartRateNotification]);

  const disconnect = useCallback(() => {
    try {
      characteristicRef.current?.removeEventListener("characteristicvaluechanged", handleHeartRateNotification);
      characteristicRef.current?.stopNotifications?.().catch(() => {});
      deviceRef.current?.removeEventListener("gattserverdisconnected", handleDisconnected);
      if (deviceRef.current?.gatt?.connected) {
        deviceRef.current.gatt.disconnect();
      }
    } catch {
      // best-effort cleanup
    }
    deviceRef.current = null;
    characteristicRef.current = null;
    clearWatchConnection();
    setConnection({ connected: false });
    setStatus("idle");
  }, [handleDisconnected, handleHeartRateNotification]);

  useEffect(() => {
    return () => {
      try {
        characteristicRef.current?.removeEventListener("characteristicvaluechanged", handleHeartRateNotification);
        if (deviceRef.current?.gatt?.connected) deviceRef.current.gatt.disconnect();
      } catch {
        // ignore on unmount
      }
    };
  }, [handleHeartRateNotification]);

  return {
    status, // idle | requesting | connecting | connected | disconnected | unsupported | error
    errorMessage,
    connection, // persisted { connected, deviceName, connectedAt, lastSyncAt }
    latestReading,
    isBluetoothSupported,
    connect,
    disconnect,
  };
}
