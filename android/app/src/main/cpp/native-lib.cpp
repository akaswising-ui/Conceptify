#include <jni.h>
#include <dlfcn.h>
#include <algorithm>
#include <cstdint>
#include <string>
#include <vector>
#include <utility>
#include <limits>
#include <climits>

namespace {
using ProgressFn = std::uint32_t (*)(std::uint64_t, std::uint64_t);
using AccuracyFn = std::uint32_t (*)(std::uint64_t, std::uint64_t);
using XpFn = std::uint32_t (*)(std::uint32_t);
using DurationFn = std::size_t (*)(std::uint64_t, char*, std::size_t);
using SrsFn = std::uint32_t (*)(std::uint32_t, std::uint32_t, std::uint32_t, float);
using ValidateFn = std::int32_t (*)(std::int32_t, const char*);
using ValidateSubmissionFn = std::int32_t (*)(std::int32_t, const char*, const char*);
using ValidateVocabularyFn = std::int32_t (*)(const char*, const char*, const char*, const char*);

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


namespace {
std::u16string readUtf16(JNIEnv* environment, jstring value) {
    if (value == nullptr) return {};
    const jsize length = environment->GetStringLength(value);
    const jchar* characters = environment->GetStringChars(value, nullptr);
    if (characters == nullptr) return {};
    std::u16string result(reinterpret_cast<const char16_t*>(characters),
                          reinterpret_cast<const char16_t*>(characters) + length);
    environment->ReleaseStringChars(value, characters);
    return result;
}

char16_t asciiLower(char16_t value) {
    if (value >= u'A' && value <= u'Z') return static_cast<char16_t>(value + (u'a' - u'A'));
    return value;
}

std::u16string lowerAscii(std::u16string value) {
    for (char16_t& unit : value) unit = asciiLower(unit);
    return value;
}

bool fieldEquals(const std::u16string& entry, const std::u16string& needle) {
    std::size_t start = 0;
    while (start <= entry.size()) {
        const std::size_t end = entry.find_first_of(u"\t\n", start);
        const std::u16string field = entry.substr(start,
                end == std::u16string::npos ? std::u16string::npos : end - start);
        if (lowerAscii(field) == needle) return true;
        if (end == std::u16string::npos) break;
        start = end + 1;
    }
    return false;
}

bool fieldContains(const std::u16string& entry, const std::u16string& needle,
                   bool prefixOnly) {
    std::size_t start = 0;
    while (start <= entry.size()) {
        const std::size_t end = entry.find_first_of(u"\t\n", start);
        const std::u16string field = entry.substr(start,
                end == std::u16string::npos ? std::u16string::npos : end - start);
        const std::u16string lowered = lowerAscii(field);
        if (prefixOnly ? (lowered.size() >= needle.size()
                && lowered.compare(0, needle.size(), needle) == 0)
                : lowered.find(needle) != std::u16string::npos) return true;
        if (end == std::u16string::npos) break;
        start = end + 1;
    }
    return false;
}

int vocabularyMatchScore(const std::u16string& entry, const std::u16string& query) {
    if (query.empty()) return 1;
    if (lowerAscii(entry) == query || fieldEquals(entry, query)) return 1000;
    if (fieldContains(entry, query, true)) return 700;
    if (fieldContains(entry, query, false)) return 300;
    return 0;
}

std::u16string normaliseAnswer(const std::u16string& value) {
    std::size_t start = 0;
    std::size_t end = value.size();
    while (start < end && (value[start] == u' ' || value[start] == u'\n'
            || value[start] == u'\r' || value[start] == u'\t')) ++start;
    while (end > start && (value[end - 1] == u' ' || value[end - 1] == u'\n'
            || value[end - 1] == u'\r' || value[end - 1] == u'\t')) --end;
    return lowerAscii(value.substr(start, end - start));
}
}

extern "C" JNIEXPORT jintArray JNICALL
Java_com_conceptify_learning_NativeCore_nativeSearchVocabulary(JNIEnv* environment, jclass,
                                                                jobjectArray entries,
                                                                jstring query, jint limit) {
    const jsize count = entries == nullptr ? 0 : environment->GetArrayLength(entries);
    const std::u16string search = readUtf16(environment, query);
    if (count <= 0 || count > 50000 || search.size() > 128) {
        return environment->NewIntArray(0);
    }
    const jint safeLimit = std::clamp<jint>(limit, 1, 100);
    std::vector<std::pair<int, jint>> matches;
    matches.reserve(static_cast<std::size_t>(std::min<jsize>(count, safeLimit * 8)));
    for (jsize index = 0; index < count; ++index) {
        auto item = static_cast<jstring>(environment->GetObjectArrayElement(entries, index));
        if (item == nullptr) continue;
        const std::u16string text = readUtf16(environment, item);
        environment->DeleteLocalRef(item);
        const int score = vocabularyMatchScore(text, lowerAscii(search));
        if (score > 0) matches.emplace_back(score, static_cast<jint>(index));
    }
    std::stable_sort(matches.begin(), matches.end(),
            [](const auto& left, const auto& right) { return left.first > right.first; });
    const jsize resultCount = static_cast<jsize>(std::min<std::size_t>(
            matches.size(), static_cast<std::size_t>(safeLimit)));
    std::vector<jint> result(static_cast<std::size_t>(resultCount));
    for (jsize index = 0; index < resultCount; ++index) {
        result[static_cast<std::size_t>(index)] = matches[static_cast<std::size_t>(index)].second;
    }
    jintArray output = environment->NewIntArray(resultCount);
    if (output != nullptr && resultCount > 0) {
        environment->SetIntArrayRegion(output, 0, resultCount, result.data());
    }
    return output;
}

extern "C" JNIEXPORT jintArray JNICALL
Java_com_conceptify_learning_NativeCore_nativeScoreBatch(JNIEnv* environment, jclass,
                                                          jobjectArray answers,
                                                          jobjectArray expected,
                                                          jintArray weights) {
    const jsize count = answers == nullptr ? 0 : environment->GetArrayLength(answers);
    const jsize expectedCount = expected == nullptr ? 0 : environment->GetArrayLength(expected);
    const jsize weightCount = weights == nullptr ? 0 : environment->GetArrayLength(weights);
    if (count <= 0 || count > 10000 || expectedCount != count
            || (weights != nullptr && weightCount != count)) {
        return environment->NewIntArray(2);
    }
    std::vector<jint> weightValues(static_cast<std::size_t>(count), 1);
    if (weights != nullptr) environment->GetIntArrayRegion(weights, 0, count, weightValues.data());
    std::int64_t correct = 0;
    std::int64_t points = 0;
    for (jsize index = 0; index < count; ++index) {
        auto answer = static_cast<jstring>(environment->GetObjectArrayElement(answers, index));
        auto solution = static_cast<jstring>(environment->GetObjectArrayElement(expected, index));
        const bool matches = answer != nullptr && solution != nullptr
                && normaliseAnswer(readUtf16(environment, answer))
                    == normaliseAnswer(readUtf16(environment, solution));
        if (answer != nullptr) environment->DeleteLocalRef(answer);
        if (solution != nullptr) environment->DeleteLocalRef(solution);
        if (matches) {
            ++correct;
            points += std::max<jint>(0, weightValues[static_cast<std::size_t>(index)]);
        }
    }
    const jint result[2] = {
        static_cast<jint>(std::min<std::int64_t>(correct, INT_MAX)),
        static_cast<jint>(std::min<std::int64_t>(points, INT_MAX))
    };
    jintArray output = environment->NewIntArray(2);
    if (output != nullptr) environment->SetIntArrayRegion(output, 0, 2, result);
    return output;
}

extern "C" JNIEXPORT jint JNICALL
Java_com_conceptify_learning_NativeCore_nativeValidateSubmission(JNIEnv* environment, jclass,
                                                                  jint language, jstring source,
                                                                  jstring requiredToken) {
    if (source == nullptr || requiredToken == nullptr) return 0;
    const char* code = environment->GetStringUTFChars(source, nullptr);
    if (code == nullptr) return 0;
    const char* token = environment->GetStringUTFChars(requiredToken, nullptr);
    if (token == nullptr) {
        environment->ReleaseStringUTFChars(source, code);
        return 0;
    }
    const auto function = rustSymbol<ValidateSubmissionFn>("conceptify_validate_submission");
    const std::int32_t result = function == nullptr ? 0
            : function(language, code, token);
    environment->ReleaseStringUTFChars(requiredToken, token);
    environment->ReleaseStringUTFChars(source, code);
    return static_cast<jint>(result);
}

extern "C" JNIEXPORT jint JNICALL
Java_com_conceptify_learning_NativeCore_nativeValidateVocabularyEntry(JNIEnv* environment, jclass,
                                                                       jstring languageCode,
                                                                       jstring word,
                                                                       jstring reading,
                                                                       jstring meaning) {
    if (languageCode == nullptr || word == nullptr || reading == nullptr || meaning == nullptr) return 0;
    const char* language = environment->GetStringUTFChars(languageCode, nullptr);
    const char* target = environment->GetStringUTFChars(word, nullptr);
    const char* pronunciation = environment->GetStringUTFChars(reading, nullptr);
    const char* definition = environment->GetStringUTFChars(meaning, nullptr);
    if (language == nullptr || target == nullptr || pronunciation == nullptr || definition == nullptr) {
        if (language != nullptr) environment->ReleaseStringUTFChars(languageCode, language);
        if (target != nullptr) environment->ReleaseStringUTFChars(word, target);
        if (pronunciation != nullptr) environment->ReleaseStringUTFChars(reading, pronunciation);
        if (definition != nullptr) environment->ReleaseStringUTFChars(meaning, definition);
        return 0;
    }
    const auto function = rustSymbol<ValidateVocabularyFn>("conceptify_validate_vocabulary_entry");
    const std::int32_t result = function == nullptr ? 0
            : function(language, target, pronunciation, definition);
    environment->ReleaseStringUTFChars(languageCode, language);
    environment->ReleaseStringUTFChars(word, target);
    environment->ReleaseStringUTFChars(reading, pronunciation);
    environment->ReleaseStringUTFChars(meaning, definition);
    return static_cast<jint>(result);
}
