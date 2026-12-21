use std::ffi::CStr;
use std::os::raw::c_char;

fn read_kind(kind: *const c_char) -> &'static str {
    if kind.is_null() {
        return "";
    }
    let value = unsafe { CStr::from_ptr(kind) };
    match value.to_str() {
        Ok("coding") => "coding",
        Ok("board") => "board",
        Ok("language") => "language",
        Ok("tutor") => "tutor",
        Ok("course") => "course",
        _ => "",
    }
}

#[no_mangle]
pub unsafe extern "C" fn conceptify_activity_points(
    kind: *const c_char,
    custom_points: f64,
    has_custom_points: u8,
) -> f64 {
    if has_custom_points != 0 && custom_points.is_finite() {
        return custom_points;
    }

    match read_kind(kind) {
        "coding" => 35.0,
        "board" => 20.0,
        "language" => 15.0,
        "tutor" => 5.0,
        _ => 10.0,
    }
}

#[no_mangle]
pub extern "C" fn conceptify_hearts_after_mistake(current_hearts: i32) -> i32 {
    current_hearts.max(0).saturating_sub(1)
}

#[no_mangle]
pub extern "C" fn conceptify_progress_after(current_progress: f64, delta: f64) -> f64 {
    let current = if current_progress.is_finite() { current_progress } else { 0.0 };
    let increment = if delta.is_finite() { delta } else { 0.0 };
    (current + increment).clamp(0.0, 100.0)
}

#[no_mangle]
pub extern "C" fn conceptify_is_chapter_unlocked(
    chapter_index: i32,
    next_unlocked_index: i32,
    is_complete: u8,
) -> u8 {
    if chapter_index < 0 || next_unlocked_index < 0 {
        return 0;
    }
    u8::from(is_complete != 0 || chapter_index == next_unlocked_index)
}

#[no_mangle]
pub unsafe extern "C" fn conceptify_answer_correct(
    candidate: *const c_char,
    expected: *const c_char,
) -> u8 {
    if candidate.is_null() || expected.is_null() {
        return 0;
    }

    let candidate_value = CStr::from_ptr(candidate).to_string_lossy().trim().to_lowercase();
    let expected_value = CStr::from_ptr(expected).to_string_lossy().trim().to_lowercase();
    u8::from(!expected_value.is_empty() && candidate_value == expected_value)
}

#[no_mangle]
pub extern "C" fn conceptify_core_version() -> *const c_char {
    static VERSION: &[u8] = b"1.0.0\0";
    VERSION.as_ptr().cast()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_activity_points_match_existing_product_rules() {
        let coding = b"coding\0";
        let board = b"board\0";
        let language = b"language\0";
        unsafe {
            assert_eq!(conceptify_activity_points(coding.as_ptr().cast(), 0.0, 0), 35.0);
            assert_eq!(conceptify_activity_points(board.as_ptr().cast(), 0.0, 0), 20.0);
            assert_eq!(conceptify_activity_points(language.as_ptr().cast(), 0.0, 0), 15.0);
        }
    }

    #[test]
    fn custom_points_override_defaults() {
        let coding = b"coding\0";
        unsafe {
            assert_eq!(conceptify_activity_points(coding.as_ptr().cast(), 42.5, 1), 42.5);
        }
    }

    #[test]
    fn hearts_never_drop_below_zero() {
        assert_eq!(conceptify_hearts_after_mistake(1), 0);
        assert_eq!(conceptify_hearts_after_mistake(0), 0);
    }

    #[test]
    fn progress_is_clamped() {
        assert_eq!(conceptify_progress_after(95.0, 10.0), 100.0);
        assert_eq!(conceptify_progress_after(-5.0, 2.0), 0.0);
    }

    #[test]
    fn only_the_next_chapter_and_completed_reviews_are_unlocked() {
        assert_eq!(conceptify_is_chapter_unlocked(0, 0, 0), 1);
        assert_eq!(conceptify_is_chapter_unlocked(1, 1, 0), 1);
        assert_eq!(conceptify_is_chapter_unlocked(2, 1, 0), 0);
        assert_eq!(conceptify_is_chapter_unlocked(2, 1, 1), 1);
    }

    #[test]
    fn negative_chapter_indices_are_never_unlocked() {
        assert_eq!(conceptify_is_chapter_unlocked(-1, 0, 0), 0);
        assert_eq!(conceptify_is_chapter_unlocked(0, -1, 0), 0);
    }

    #[test]
    fn answers_ignore_outer_whitespace_and_case() {
        let candidate = b" Hello \0";
        let expected = b"hello\0";
        unsafe {
            assert_eq!(
                conceptify_answer_correct(candidate.as_ptr().cast(), expected.as_ptr().cast()),
                1
            );
        }
    }
}
