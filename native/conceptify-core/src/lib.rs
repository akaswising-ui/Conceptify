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


fn contains_any(haystack: &str, needles: &[&str]) -> bool {
    let lower = haystack.to_ascii_lowercase();
    needles.iter().any(|needle| lower.contains(needle))
}

fn compact_ascii(source: &str) -> String {
    source.chars().filter(|character| !character.is_whitespace())
        .flat_map(char::to_lowercase).collect()
}

fn has_unbounded_loop(source: &str) -> bool {
    let compact = compact_ascii(source);
    [
        "while(true)", "while(1)", "for(;;)", "loop{",
        "while1:", "whiletrue:",
    ].iter().any(|pattern| compact.contains(pattern))
}

fn has_disallowed_runtime_access(source: &str) -> bool {
    let compact = compact_ascii(source);
    compact.contains("unsafe{") || contains_any(source, &[
        "system(", "popen(", "fork(", "execve(", "createprocess(",
        "processbuilder", "runtime.getruntime", "std::process::command",
        "std::fs::", "std::net::", "filesystem::", "socket(",
        "tcpstream", "httprequest", "urlconnection", "unsafe{",
        "unsafe ", "ptr::read", "from_raw_parts",
    ])
}

fn has_valid_text(source: &str, maximum: usize) -> bool {
    !source.trim().is_empty()
        && source.len() <= maximum
        && source.chars().all(|character| {
            !character.is_control() || character == '\n'
                || character == '\r' || character == '\t'
        })
}

fn contains_han(text: &str) -> bool {
    text.chars().any(|character| {
        matches!(character as u32,
            0x3400..=0x4DBF | 0x4E00..=0x9FFF | 0xF900..=0xFAFF
                | 0x20000..=0x2A6DF | 0x2A700..=0x2B73F
                | 0x2B740..=0x2B81F | 0x2B820..=0x2CEAF)
    })
}

fn contains_japanese_script(text: &str) -> bool {
    text.chars().any(|character| {
        matches!(character as u32,
            0x3040..=0x309F | 0x30A0..=0x30FF | 0x31F0..=0x31FF
                | 0x3400..=0x4DBF | 0x4E00..=0x9FFF | 0xF900..=0xFAFF)
    })
}

#[no_mangle]
pub extern "C" fn conceptify_validate_submission(
    language: i32,
    source: *const c_char,
    required_token: *const c_char,
) -> i32 {
    if source.is_null() || required_token.is_null() { return 0; }
    let source_value = unsafe { CStr::from_ptr(source) };
    let token_value = unsafe { CStr::from_ptr(required_token) };
    let code = match source_value.to_str() {
        Ok(value) => value,
        Err(_) => return 2,
    };
    let token = match token_value.to_str() {
        Ok(value) => value,
        Err(_) => return 2,
    };
    if code.len() > 65_536 { return 3; }
    if token.trim().is_empty() || token.len() > 256 || !has_valid_text(code, 65_536) {
        return 0;
    }
    if !code.contains(token) || !delimiters_balanced(code) { return 0; }
    if has_unbounded_loop(code) || has_disallowed_runtime_access(code) { return 2; }
    if language < 0 || language > 3 { return 0; }
    if language <= 2 && conceptify_validate_source(language, source) != 1 { return 0; }
    1
}

fn valid_record_field(value: &str, maximum: usize, allow_empty: bool) -> bool {
    (allow_empty || !value.trim().is_empty())
        && value.len() <= maximum
        && value.chars().all(|character| {
            !character.is_control() || character == '\n'
                || character == '\r' || character == '\t'
        })
}

fn valid_academic_year(value: &str) -> bool {
    let parts: Vec<&str> = value.split('-').collect();
    if parts.len() != 2 || parts[0].len() != 4 || parts[1].len() != 2
        || !parts[0].chars().all(|character| character.is_ascii_digit())
        || !parts[1].chars().all(|character| character.is_ascii_digit()) {
        return false;
    }
    let start: u32 = match parts[0].parse() {
        Ok(year) => year,
        Err(_) => return false,
    };
    let next = (start + 1) % 100;
    parts[1].parse::<u32>().map(|year| year == next).unwrap_or(false)
}

fn valid_school_class(value: &str) -> bool {
    let trimmed = value.trim();
    let lower = trimmed.to_ascii_lowercase();
    let digits = lower.strip_prefix("class").unwrap_or(&lower).trim();
    if digits.is_empty() || digits.len() > 2
        || !digits.chars().all(|character| character.is_ascii_digit()) {
        return false;
    }
    digits.parse::<u32>().map(|grade| (1..=12).contains(&grade)).unwrap_or(false)
}

#[no_mangle]
pub extern "C" fn conceptify_validate_academic_record(
    board_id: *const c_char,
    academic_year: *const c_char,
    school_class: *const c_char,
    medium: *const c_char,
    subject: *const c_char,
    chapter: *const c_char,
    topic: *const c_char,
    body: *const c_char,
) -> i32 {
    if board_id.is_null() || academic_year.is_null() || school_class.is_null()
        || medium.is_null() || subject.is_null() || chapter.is_null()
        || topic.is_null() || body.is_null() { return 0; }
    let board_c = unsafe { CStr::from_ptr(board_id) };
    let year_c = unsafe { CStr::from_ptr(academic_year) };
    let grade_c = unsafe { CStr::from_ptr(school_class) };
    let language_c = unsafe { CStr::from_ptr(medium) };
    let course_c = unsafe { CStr::from_ptr(subject) };
    let section_c = unsafe { CStr::from_ptr(chapter) };
    let concept_c = unsafe { CStr::from_ptr(topic) };
    let text_c = unsafe { CStr::from_ptr(body) };
    let board = match board_c.to_str() { Ok(value) => value, Err(_) => return 0 };
    let year = match year_c.to_str() { Ok(value) => value, Err(_) => return 0 };
    let grade = match grade_c.to_str() { Ok(value) => value, Err(_) => return 0 };
    let language = match language_c.to_str() { Ok(value) => value, Err(_) => return 0 };
    let course = match course_c.to_str() { Ok(value) => value, Err(_) => return 0 };
    let section = match section_c.to_str() { Ok(value) => value, Err(_) => return 0 };
    let concept = match concept_c.to_str() { Ok(value) => value, Err(_) => return 0 };
    let text = match text_c.to_str() { Ok(value) => value, Err(_) => return 0 };

    if board.len() > 64 || board.trim().is_empty()
        || !board.chars().all(|character| character.is_ascii_lowercase()
            || character.is_ascii_digit() || character == '_' || character == '-') {
        return 0;
    }
    if !valid_academic_year(year) || !valid_school_class(grade)
        || !valid_record_field(language, 40, false)
        || !valid_record_field(course, 80, false)
        || !valid_record_field(section, 120, false)
        || !valid_record_field(concept, 120, false)
        || !valid_record_field(text, 24_000, false) {
        return 0;
    }
    1
}

#[no_mangle]
pub extern "C" fn conceptify_validate_vocabulary_entry(
    language_code: *const c_char,
    word: *const c_char,
    reading: *const c_char,
    meaning: *const c_char,
) -> i32 {
    if language_code.is_null() || word.is_null()
        || reading.is_null() || meaning.is_null() { return 0; }
    let code = match unsafe { CStr::from_ptr(language_code) }.to_str() {
        Ok(value) => value,
        Err(_) => return 0,
    };
    let target = match unsafe { CStr::from_ptr(word) }.to_str() {
        Ok(value) => value,
        Err(_) => return 0,
    };
    let pronunciation = match unsafe { CStr::from_ptr(reading) }.to_str() {
        Ok(value) => value,
        Err(_) => return 0,
    };
    let definition = match unsafe { CStr::from_ptr(meaning) }.to_str() {
        Ok(value) => value,
        Err(_) => return 0,
    };
    if code.len() > 8 || !code.chars().all(|value| value.is_ascii_alphabetic())
        || !has_valid_text(target, 512) || !has_valid_text(definition, 2048)
        || pronunciation.len() > 512
        || (!pronunciation.is_empty() && !has_valid_text(pronunciation, 512)) {
        return 0;
    }
    if code == "zh" && !contains_han(target) { return 0; }
    if code == "ja" && !contains_japanese_script(target) { return 0; }
    1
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
    fn academic_record_validation_checks_board_year_class_and_text_bounds() {
        let board = CString::new("hbse").unwrap();
        let year = CString::new("2026-27").unwrap();
        let grade = CString::new("Class 10").unwrap();
        let medium = CString::new("Hindi").unwrap();
        let subject = CString::new("Science").unwrap();
        let chapter = CString::new("Life Processes").unwrap();
        let topic = CString::new("Photosynthesis").unwrap();
        let text = CString::new("Green plants make food using light energy.").unwrap();
        assert_eq!(conceptify_validate_academic_record(
            board.as_ptr(), year.as_ptr(), grade.as_ptr(), medium.as_ptr(),
            subject.as_ptr(), chapter.as_ptr(), topic.as_ptr(), text.as_ptr()), 1);

        let invalid_year = CString::new("2026-29").unwrap();
        assert_eq!(conceptify_validate_academic_record(
            board.as_ptr(), invalid_year.as_ptr(), grade.as_ptr(), medium.as_ptr(),
            subject.as_ptr(), chapter.as_ptr(), topic.as_ptr(), text.as_ptr()), 0);

        let invalid_grade = CString::new("Class 13").unwrap();
        assert_eq!(conceptify_validate_academic_record(
            board.as_ptr(), year.as_ptr(), invalid_grade.as_ptr(), medium.as_ptr(),
            subject.as_ptr(), chapter.as_ptr(), topic.as_ptr(), text.as_ptr()), 0);
    }

    #[test]
    fn vocabulary_validation_checks_japanese_and_chinese_script_data() {
        let zh = CString::new("zh").unwrap();
        let hanzi = CString::new("你好").unwrap();
        let pinyin = CString::new("nǐ hǎo").unwrap();
        let meaning = CString::new("hello").unwrap();
        assert_eq!(conceptify_validate_vocabulary_entry(
            zh.as_ptr(), hanzi.as_ptr(), pinyin.as_ptr(), meaning.as_ptr()), 1);

        let ja = CString::new("ja").unwrap();
        let kana = CString::new("こんにちは").unwrap();
        let reading = CString::new("こんにちは").unwrap();
        assert_eq!(conceptify_validate_vocabulary_entry(
            ja.as_ptr(), kana.as_ptr(), reading.as_ptr(), meaning.as_ptr()), 1);

        let latin = CString::new("hello").unwrap();
        assert_eq!(conceptify_validate_vocabulary_entry(
            zh.as_ptr(), latin.as_ptr(), pinyin.as_ptr(), meaning.as_ptr()), 0);
    }

    #[test]
    fn submission_validation_requires_token_balanced_source_and_entry_point() {
        let java = CString::new("public class Main { public static void main(String[] args) { print(); } }").unwrap();
        let token = CString::new("print()").unwrap();
        assert_eq!(conceptify_validate_submission(0, java.as_ptr(), token.as_ptr()), 1);

        let wrong_token = CString::new("missing").unwrap();
        assert_eq!(conceptify_validate_submission(0, java.as_ptr(), wrong_token.as_ptr()), 0);

        let malformed = CString::new("public class Main { public static void main(String[] args) { print(); ").unwrap();
        assert_eq!(conceptify_validate_submission(0, malformed.as_ptr(), token.as_ptr()), 0);
    }

    #[test]
    fn submission_validation_rejects_common_unsafe_or_unbounded_constructs() {
        let java = CString::new("public class Main { public static void main(String[] args) { while(true) { print(); } } }").unwrap();
        let token = CString::new("print()").unwrap();
        assert_eq!(conceptify_validate_submission(0, java.as_ptr(), token.as_ptr()), 2);

        let cpp = CString::new("#include <cstdlib> int main() { system(\"whoami\"); return 0; }").unwrap();
        let cpp_token = CString::new("system").unwrap();
        assert_eq!(conceptify_validate_submission(1, cpp.as_ptr(), cpp_token.as_ptr()), 2);
    }

    #[test]
    fn submission_validation_enforces_source_size_limit() {
        let large_code = format!("{}needle", " ".repeat(65_537));
        let source = CString::new(large_code).unwrap();
        let token = CString::new("needle").unwrap();
        assert_eq!(conceptify_validate_submission(3, source.as_ptr(), token.as_ptr()), 3);
    }

    #[test]
    fn source_check_ignores_delimiters_inside_strings() {
        let good = CString::new("public class Main { public static void main(String[] args) { String s = \"}\"; } }").unwrap();
        let bad = CString::new("public class Main { public static void main(String[] args) { ").unwrap();
        assert_eq!(conceptify_validate_source(0, good.as_ptr()), 1);
        assert_eq!(conceptify_validate_source(0, bad.as_ptr()), 0);
    }
}
