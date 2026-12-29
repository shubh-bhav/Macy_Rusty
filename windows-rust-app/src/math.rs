/// Safe, zero-dependency arithmetic evaluator for Quick Search (supports + - * / and parentheses).
pub fn eval_math(input: &str) -> Option<f64> {
    let cleaned: String = input.chars().filter(|c| !c.is_whitespace()).collect();
    if cleaned.is_empty() || !cleaned.chars().any(|c| "+-*/".contains(c)) {
        return None;
    }
    if !cleaned
        .chars()
        .all(|c| c.is_ascii_digit() || "+-*/().".contains(c))
    {
        return None;
    }

    let chars: Vec<char> = cleaned.chars().collect();
    let mut pos = 0;
    let val = parse_expr(&chars, &mut pos)?;
    if pos == chars.len() && val.is_finite() {
        Some(val)
    } else {
        None
    }
}

pub fn format_number(value: f64) -> String {
    if (value.fract()).abs() < 1e-9 {
        format!("{:.0}", value)
    } else {
        let s = format!("{:.4}", value);
        s.trim_end_matches('0').trim_end_matches('.').to_string()
    }
}

fn parse_expr(chars: &[char], pos: &mut usize) -> Option<f64> {
    let mut left = parse_term(chars, pos)?;
    while *pos < chars.len() {
        match chars[*pos] {
            '+' => {
                *pos += 1;
                left += parse_term(chars, pos)?;
            }
            '-' => {
                *pos += 1;
                left -= parse_term(chars, pos)?;
            }
            _ => break,
        }
    }
    Some(left)
}

fn parse_term(chars: &[char], pos: &mut usize) -> Option<f64> {
    let mut left = parse_factor(chars, pos)?;
    while *pos < chars.len() {
        match chars[*pos] {
            '*' => {
                *pos += 1;
                left *= parse_factor(chars, pos)?;
            }
            '/' => {
                *pos += 1;
                let right = parse_factor(chars, pos)?;
                if right.abs() < f64::EPSILON {
                    return None;
                }
                left /= right;
            }
            _ => break,
        }
    }
    Some(left)
}

fn parse_factor(chars: &[char], pos: &mut usize) -> Option<f64> {
    if *pos >= chars.len() {
        return None;
    }
    if chars[*pos] == '-' {
        *pos += 1;
        return Some(-parse_factor(chars, pos)?);
    }
    if chars[*pos] == '+' {
        *pos += 1;
        return parse_factor(chars, pos);
    }
    if chars[*pos] == '(' {
        *pos += 1;
        let val = parse_expr(chars, pos)?;
        if *pos >= chars.len() || chars[*pos] != ')' {
            return None;
        }
        *pos += 1;
        return Some(val);
    }

    let start = *pos;
    let mut seen_dot = false;
    while *pos < chars.len() {
        let ch = chars[*pos];
        if ch.is_ascii_digit() {
            *pos += 1;
        } else if ch == '.' && !seen_dot {
            seen_dot = true;
            *pos += 1;
        } else {
            break;
        }
    }
    if start == *pos {
        return None;
    }
    let slice: String = chars[start..*pos].iter().collect();
    slice.parse::<f64>().ok()
}
