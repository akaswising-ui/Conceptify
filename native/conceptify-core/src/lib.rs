use std::ffi::CStr;
use std::os::raw::c_char;

#[no_mangle]
pub extern "C" fn conceptify_progress_percent(value: u64, target: u64) -> u32 {
    if target == 0 { return 0; }
    let percent = (value as u128).saturating_mul(100) / target as u128;
    percent.min(100) as u32
}

#[no_mangle]
pub extern "C" fn conceptify_accuracy_percent(correct: u64, incorrect: u64) -> u32 {
    let total = correct as u128 + incorrect as u128;
    if total == 0 { return 0; }
    let numerator = (correct as u128).saturating_mul(100);
    ((numerator + total / 2) / total).min(100) as u32
}

#[no_mangle]
pub extern "C" fn conceptify_xp_for_activity(activity_type: u32) -> u32 {
    match activity_type {
        0 => 5, 1 => 10, 2 => 20, 3 => 35, 4 => 15, 5 => 20, _ => 5,
    }
}

#[no_mangle]
pub extern "C" fn conceptify_srs_interval(
    repetitions: u32,
    interval_days: u32,
    quality: u32,
    ease_factor: f32,
) -> u32 {
    if quality < 3 { return 1; }
    if repetitions == 0 { return 1; }
    if repetitions == 1 { return 6; }
    let ease = if ease_factor.is_finite() { ease_factor.max(1.3).min(2.5) } else { 2.5 };
    ((interval_days as f32) * ease).round().max(1.0).min(3650.0) as u32
}

#[no_mangle]
pub extern "C" fn conceptify_format_duration(seconds: u64, output: *mut c_char, capacity: usize) -> usize {
    if output.is_null() || capacity == 0 { return 0; }
    let hours = seconds / 3600;
    let minutes = (seconds % 3600) / 60;
    let remainder = seconds % 60;
    let text = if hours > 0 { format!("{} hr {} min", hours, minutes) }
        else if minutes > 0 && remainder > 0 { format!("{} min {} sec", minutes, remainder) }
        else if minutes > 0 { format!("{} min", minutes) }
        else { format!("{} sec", remainder) };
    let bytes = text.as_bytes();
    let count = bytes.len().min(capacity - 1);
    unsafe {
        std::ptr::copy_nonoverlapping(bytes.as_ptr(), output.cast::<u8>(), count);
        *output.add(count) = 0;
    }
    count
}

fn delimiters_balanced(source: &str) -> bool {
    let mut stack: Vec<char> = Vec::new();
    let mut quote: Option<char> = None;
    let mut escaped = false;
    let mut line_comment = false;
    let mut block_comment = false;
    let chars: Vec<char> = source.chars().collect();
    let mut index = 0usize;
    while index < chars.len() {
        let current = chars[index];
        let next = chars.get(index + 1).copied();
        if line_comment {
            if current == '\n' { line_comment = false; }
            index += 1;
            continue;
        }
        if block_comment {
            if current == '*' && next == Some('/') { block_comment = false; index += 2; }
            else { index += 1; }
            continue;
        }
        if let Some(active_quote) = quote {
            if escaped { escaped = false; }
            else if current == '\\' { escaped = true; }
            else if current == active_quote { quote = None; }
            index += 1;
            continue;
        }
        if current == '/' && next == Some('/') { line_comment = true; index += 2; continue; }
        if current == '/' && next == Some('*') { block_comment = true; index += 2; continue; }
        if current == '"' || current == '\'' { quote = Some(current); index += 1; continue; }
        match current {
            '(' | '{' | '[' => stack.push(current),
            ')' | '}' | ']' => {
                let expected = match current { ')' => '(', '}' => '{', _ => '[' };
                if stack.pop() != Some(expected) { return false; }
            }
            _ => {}
        }
        index += 1;
    }
    quote.is_none() && !block_comment && stack.is_empty()
}

#[no_mangle]
pub extern "C" fn conceptify_validate_source(language: i32, source: *const c_char) -> i32 {
    if source.is_null() { return 0; }
    let code = unsafe { CStr::from_ptr(source) }.to_string_lossy();
    if code.trim().is_empty() || !delimiters_balanced(&code) { return 0; }
    let has_entry = match language {
        0 => code.contains("public static void main") || code.contains("static void main"),
        1 => code.contains("int main") || code.contains("auto main"),
        2 => code.contains("fn main"),
        _ => false,
    };
    if has_entry { 1 } else { 0 }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::ffi::CString;

    #[test]
    fn progress_is_clamped_and_handles_zero_target() {
        assert_eq!(conceptify_progress_percent(1, 3), 33);
        assert_eq!(conceptify_progress_percent(8, 3), 100);
        assert_eq!(conceptify_progress_percent(8, 0), 0);
    }

    #[test]
    fn accuracy_uses_attempts_and_handles_large_counters() {
        assert_eq!(conceptify_accuracy_percent(3, 1), 75);
        assert_eq!(conceptify_accuracy_percent(0, 0), 0);
        assert_eq!(conceptify_accuracy_percent(u64::MAX, u64::MAX), 50);
        assert_eq!(conceptify_accuracy_percent(u64::MAX, 0), 100);
    }

    #[test]
    fn xp_is_fixed() {
        assert_eq!(conceptify_xp_for_activity(0), 5);
        assert_eq!(conceptify_xp_for_activity(2), 20);
        assert_eq!(conceptify_xp_for_activity(3), 35);
        assert_eq!(conceptify_xp_for_activity(4), 15);
    }

    #[test]
    fn spaced_repetition_uses_learning_interval_and_resets_missed_cards() {
        assert_eq!(conceptify_srs_interval(0, 0, 5, 2.5), 1);
        assert_eq!(conceptify_srs_interval(1, 1, 5, 2.5), 6);
        assert_eq!(conceptify_srs_interval(2, 6, 5, 2.5), 15);
        assert_eq!(conceptify_srs_interval(4, 20, 0, 2.5), 1);
        assert_eq!(conceptify_srs_interval(4, 20, 5, f32::NAN), 50);
    }

    #[test]
    fn durations_use_whole_units() {
        let mut output = [0_i8; 64];
        conceptify_format_duration(12, output.as_mut_ptr(), output.len());
        let text = unsafe { CStr::from_ptr(output.as_ptr()) }.to_str().unwrap();
        assert_eq!(text, "12 sec");
        conceptify_format_duration(89, output.as_mut_ptr(), output.len());
        let text = unsafe { CStr::from_ptr(output.as_ptr()) }.to_str().unwrap();
        assert_eq!(text, "1 min 29 sec");
        conceptify_format_duration(3660, output.as_mut_ptr(), output.len());
        let text = unsafe { CStr::from_ptr(output.as_ptr()) }.to_str().unwrap();
        assert_eq!(text, "1 hr 1 min");
    }

    #[test]
    fn source_check_ignores_delimiters_inside_strings() {
        let good = CString::new("public class Main { public static void main(String[] args) { String s = \"}\"; } }").unwrap();
        let bad = CString::new("public class Main { public static void main(String[] args) { ").unwrap();
        assert_eq!(conceptify_validate_source(0, good.as_ptr()), 1);
        assert_eq!(conceptify_validate_source(0, bad.as_ptr()), 0);
    }
}
