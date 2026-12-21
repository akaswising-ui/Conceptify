cmake_minimum_required(VERSION 3.22.1)
project(conceptify_jni LANGUAGES CXX)

set(RUST_CORE_LIBRARY
    "${CMAKE_CURRENT_LIST_DIR}/../jniLibs/${ANDROID_ABI}/libconceptify_core.so")

if(NOT EXISTS "${RUST_CORE_LIBRARY}")
    message(FATAL_ERROR
        "Rust core library is missing: ${RUST_CORE_LIBRARY}. Build native/rust with cargo-ndk before Gradle.")
endif()

add_library(conceptify_core SHARED IMPORTED GLOBAL)
set_target_properties(conceptify_core PROPERTIES
    IMPORTED_LOCATION "${RUST_CORE_LIBRARY}")

add_library(conceptify_jni SHARED conceptify_jni.cpp)
target_compile_features(conceptify_jni PRIVATE cxx_std_17)
target_compile_options(conceptify_jni PRIVATE -Wall -Wextra)
target_link_libraries(conceptify_jni PRIVATE conceptify_core log)
