package com.conceptify.learning;

public final class NativeCore {
    private static final boolean LOADED;

    static {
        boolean loaded;
        try {
            System.loadLibrary("conceptify_jni");
            loaded = true;
        } catch (UnsatisfiedLinkError | SecurityException failure) {
            loaded = false;
        }
        LOADED = loaded;
    }

    private NativeCore() { }

    public static boolean isLoaded() { return LOADED; }

    public static int progressPercent(long value, long target) {
        if (LOADED) return nativeProgressPercent(Math.max(0L, value), Math.max(0L, target));
        if (target <= 0L) return 0;
        return (int) Math.max(0L, Math.min(100L, Math.round((double) Math.max(0L, value) * 100.0 / target)));
    }

    public static int accuracyPercent(long correct, long incorrect) {
        if (LOADED) return nativeAccuracy(Math.max(0L, correct), Math.max(0L, incorrect));
        long c = Math.max(0L, correct);
        long w = Math.max(0L, incorrect);
        double total = (double) c + (double) w;
        return total == 0.0 ? 0 : (int) Math.round(c * 100.0 / total);
    }

    public static int xpForActivity(int activityType) {
        if (LOADED) return nativeXpForActivity(Math.max(0, activityType));
        switch (activityType) {
            case 0: return 5;
            case 1: return 10;
            case 2: return 20;
            case 3: return 35;
            case 4: return 15;
            case 5: return 20;
            default: return 5;
        }
    }

    public static int srsInterval(int repetitions, int intervalDays, int quality, float easeFactor) {
        int safeRepetitions = Math.max(0, repetitions);
        int safeInterval = Math.max(0, intervalDays);
        int safeQuality = Math.max(0, Math.min(5, quality));
        float safeEase = Math.max(1.3f, Math.min(2.5f, Float.isFinite(easeFactor) ? easeFactor : 2.5f));
        if (LOADED) return nativeSrsInterval(safeRepetitions, safeInterval, safeQuality, safeEase);
        if (safeQuality < 3) return 1;
        if (safeRepetitions == 0) return 1;
        if (safeRepetitions == 1) return 6;
        return Math.max(1, Math.min(3650, Math.round(safeInterval * safeEase)));
    }

    public static String formatDuration(long seconds) {
        long value = Math.max(0L, seconds);
        if (LOADED) return nativeFormatDuration(value);
        long hours = value / 3600L;
        long minutes = (value % 3600L) / 60L;
        long secs = value % 60L;
        if (hours > 0L) return hours + " hr " + minutes + " min";
        if (minutes > 0L) return minutes + " min" + (secs > 0L ? " " + secs + " sec" : "");
        return secs + " sec";
    }

    public static boolean validateSource(int language, String source) {
        if (source == null || source.trim().isEmpty()) return false;
        return LOADED && nativeValidateSource(language, source) == 1;
    }

    private static native int nativeProgressPercent(long value, long target);
    private static native int nativeAccuracy(long correct, long incorrect);
    private static native int nativeXpForActivity(int activityType);
    private static native String nativeFormatDuration(long seconds);
    private static native int nativeSrsInterval(int repetitions, int intervalDays, int quality, float easeFactor);
    private static native int nativeValidateSource(int language, String source);
}
