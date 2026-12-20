#include <jni.h>
#include <dlfcn.h>
#include <algorithm>
#include <cstdint>
#include <string>

namespace {
using ProgressFn = std::uint32_t (*)(std::uint64_t, std::uint64_t);
using AccuracyFn = std::uint32_t (*)(std::uint64_t, std::uint64_t);
using XpFn = std::uint32_t (*)(std::uint32_t);
using DurationFn = std::size_t (*)(std::uint64_t, char*, std::size_t);
using SrsFn = std::uint32_t (*)(std::uint32_t, std::uint32_t, std::uint32_t, float);
using ValidateFn = std::int32_t (*)(std::int32_t, const char*);

void* rustHandle() {
    static void* handle = dlopen("libconceptify_core.so", RTLD_NOW | RTLD_LOCAL);
    return handle;
}

template <typename Function>
Function rustSymbol(const char* name) {
    void* handle = rustHandle();
    return handle == nullptr ? nullptr : reinterpret_cast<Function>(dlsym(handle, name));
}

std::uint32_t fallbackProgress(std::uint64_t value, std::uint64_t target) {
    if (target == 0) return 0;
    const long double ratio = static_cast<long double>(value) * 100.0L /
                              static_cast<long double>(target);
    return static_cast<std::uint32_t>(std::min<long double>(100.0L, ratio));
}
}

extern "C" JNIEXPORT jint JNICALL
Java_com_conceptify_learning_NativeCore_nativeProgressPercent(JNIEnv*, jclass, jlong value, jlong target) {
    const auto safeValue = static_cast<std::uint64_t>(std::max<jlong>(0, value));
    const auto safeTarget = static_cast<std::uint64_t>(std::max<jlong>(0, target));
    const auto function = rustSymbol<ProgressFn>("conceptify_progress_percent");
    return static_cast<jint>(function != nullptr ? function(safeValue, safeTarget) : fallbackProgress(safeValue, safeTarget));
}

extern "C" JNIEXPORT jint JNICALL
Java_com_conceptify_learning_NativeCore_nativeAccuracy(JNIEnv*, jclass, jlong correct, jlong incorrect) {
    const auto safeCorrect = static_cast<std::uint64_t>(std::max<jlong>(0, correct));
    const auto safeIncorrect = static_cast<std::uint64_t>(std::max<jlong>(0, incorrect));
    const auto function = rustSymbol<AccuracyFn>("conceptify_accuracy_percent");
    if (function != nullptr) return static_cast<jint>(function(safeCorrect, safeIncorrect));
    const long double total = static_cast<long double>(safeCorrect) + safeIncorrect;
    return total == 0.0L ? 0 : static_cast<jint>(static_cast<long double>(safeCorrect) * 100.0L / total + 0.5L);
}

extern "C" JNIEXPORT jint JNICALL
Java_com_conceptify_learning_NativeCore_nativeXpForActivity(JNIEnv*, jclass, jint activityType) {
    const auto function = rustSymbol<XpFn>("conceptify_xp_for_activity");
    if (function != nullptr) return static_cast<jint>(function(static_cast<std::uint32_t>(std::max<jint>(0, activityType))));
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

extern "C" JNIEXPORT jint JNICALL
Java_com_conceptify_learning_NativeCore_nativeSrsInterval(JNIEnv*, jclass, jint repetitions,
                                                           jint intervalDays, jint quality, jfloat easeFactor) {
    const auto safeRepetitions = static_cast<std::uint32_t>(std::max<jint>(0, repetitions));
    const auto safeInterval = static_cast<std::uint32_t>(std::max<jint>(0, intervalDays));
    const auto safeQuality = static_cast<std::uint32_t>(std::clamp<jint>(quality, 0, 5));
    const float safeEase = std::max(1.3f, std::min(2.5f, easeFactor));
    const auto function = rustSymbol<SrsFn>("conceptify_srs_interval");
    if (function != nullptr) {
        return static_cast<jint>(function(safeRepetitions, safeInterval, safeQuality, safeEase));
    }
    if (safeQuality < 3U) return 1;
    if (safeRepetitions == 0U) return 1;
    if (safeRepetitions == 1U) return 6;
    return static_cast<jint>(std::max(1.0f, std::min(3650.0f,
            static_cast<float>(safeInterval) * safeEase + 0.5f)));
}

extern "C" JNIEXPORT jstring JNICALL
Java_com_conceptify_learning_NativeCore_nativeFormatDuration(JNIEnv* environment, jclass, jlong seconds) {
    char buffer[64] = {};
    const auto safeSeconds = static_cast<std::uint64_t>(std::max<jlong>(0, seconds));
    const auto function = rustSymbol<DurationFn>("conceptify_format_duration");
    if (function != nullptr) {
        function(safeSeconds, buffer, sizeof(buffer));
        return environment->NewStringUTF(buffer);
    }
    const auto hours = safeSeconds / 3600U;
    const auto minutes = (safeSeconds % 3600U) / 60U;
    const auto remainder = safeSeconds % 60U;
    std::string text;
    if (hours > 0U) text = std::to_string(hours) + " hr " + std::to_string(minutes) + " min";
    else if (minutes > 0U) text = std::to_string(minutes) + " min" + (remainder > 0U ? " " + std::to_string(remainder) + " sec" : "");
    else text = std::to_string(remainder) + " sec";
    return environment->NewStringUTF(text.c_str());
}

extern "C" JNIEXPORT jint JNICALL
Java_com_conceptify_learning_NativeCore_nativeValidateSource(JNIEnv* environment, jclass, jint language, jstring source) {
    if (source == nullptr) return 0;
    const char* value = environment->GetStringUTFChars(source, nullptr);
    if (value == nullptr) return 0;
    const auto function = rustSymbol<ValidateFn>("conceptify_validate_source");
    const std::int32_t result = function == nullptr ? 0 : function(language, value);
    environment->ReleaseStringUTFChars(source, value);
    return static_cast<jint>(result);
}
