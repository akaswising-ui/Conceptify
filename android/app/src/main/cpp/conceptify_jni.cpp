#include <jni.h>
#include <cstdint>

extern "C" double conceptify_activity_points(
        const char* kind, double custom_points, std::uint8_t has_custom_points);
extern "C" std::int32_t conceptify_hearts_after_mistake(std::int32_t current_hearts);
extern "C" double conceptify_progress_after(double current_progress, double delta);
extern "C" std::uint8_t conceptify_is_chapter_unlocked(
        std::int32_t chapter_index, std::int32_t next_unlocked_index, std::uint8_t is_complete);
extern "C" std::uint8_t conceptify_answer_correct(
        const char* candidate, const char* expected);
extern "C" const char* conceptify_core_version();

extern "C" JNIEXPORT jdouble JNICALL
Java_com_conceptify_learning_LearningCore_nativeActivityPoints(
        JNIEnv* env, jclass, jstring kind, jdouble custom_points, jboolean has_custom_points) {
    const char* kind_chars = kind == nullptr ? "" : env->GetStringUTFChars(kind, nullptr);
    if (kind != nullptr && kind_chars == nullptr) {
        return 0.0;
    }
    const double result = conceptify_activity_points(
            kind_chars, custom_points, has_custom_points == JNI_TRUE ? 1 : 0);
    if (kind != nullptr) {
        env->ReleaseStringUTFChars(kind, kind_chars);
    }
    return result;
}

extern "C" JNIEXPORT jint JNICALL
Java_com_conceptify_learning_LearningCore_nativeHeartsAfterMistake(
        JNIEnv*, jclass, jint current_hearts) {
    return static_cast<jint>(conceptify_hearts_after_mistake(
            static_cast<std::int32_t>(current_hearts)));
}

extern "C" JNIEXPORT jdouble JNICALL
Java_com_conceptify_learning_LearningCore_nativeProgressAfter(
        JNIEnv*, jclass, jdouble current_progress, jdouble delta) {
    return conceptify_progress_after(current_progress, delta);
}

extern "C" JNIEXPORT jboolean JNICALL
Java_com_conceptify_learning_LearningCore_nativeIsChapterUnlocked(
        JNIEnv*, jclass, jint chapter_index, jint next_unlocked_index, jboolean is_complete) {
    const std::uint8_t result = conceptify_is_chapter_unlocked(
            static_cast<std::int32_t>(chapter_index),
            static_cast<std::int32_t>(next_unlocked_index),
            is_complete == JNI_TRUE ? 1 : 0);
    return result == 1 ? JNI_TRUE : JNI_FALSE;
}

extern "C" JNIEXPORT jboolean JNICALL
Java_com_conceptify_learning_LearningCore_nativeAnswerCorrect(
        JNIEnv* env, jclass, jstring candidate, jstring expected) {
    const char* candidate_chars = candidate == nullptr
            ? nullptr : env->GetStringUTFChars(candidate, nullptr);
    const char* expected_chars = expected == nullptr
            ? nullptr : env->GetStringUTFChars(expected, nullptr);

    if ((candidate != nullptr && candidate_chars == nullptr)
            || (expected != nullptr && expected_chars == nullptr)) {
        if (candidate_chars != nullptr) {
            env->ReleaseStringUTFChars(candidate, candidate_chars);
        }
        if (expected_chars != nullptr) {
            env->ReleaseStringUTFChars(expected, expected_chars);
        }
        return JNI_FALSE;
    }

    const std::uint8_t result = conceptify_answer_correct(candidate_chars, expected_chars);
    if (candidate != nullptr && candidate_chars != nullptr) {
        env->ReleaseStringUTFChars(candidate, candidate_chars);
    }
    if (expected != nullptr && expected_chars != nullptr) {
        env->ReleaseStringUTFChars(expected, expected_chars);
    }
    return result == 1 ? JNI_TRUE : JNI_FALSE;
}

extern "C" JNIEXPORT jstring JNICALL
Java_com_conceptify_learning_LearningCore_nativeRuntimeInfo(JNIEnv* env, jclass) {
    const char* version = conceptify_core_version();
    return env->NewStringUTF(version == nullptr ? "Rust core unavailable" : version);
}
