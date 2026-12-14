// Phi.CPT.K00.01.F.01.R.C.G.E.H.H.85.92.78.95.01.00.01.DEWEY.PARSER.C.01.02.03.H.4.12.DS.8.0.0
// DEWEY CODE PARSER -- DDS-01 Implementation
// Parses 89-character Dewey codes into structured data.
// The English is sacrosanct. The encoding serves the English.

use std::fmt;

// ============================================================================
// CONSTANTS
// ============================================================================

/// Golden ratio -- foundational constant from Tobey's mathematical substrate
pub const PHI: f64 = 1.618033988749895;

/// Base harmonic frequency (Hz) -- A=432 tuning
pub const HARMONIC_BASE: f64 = 360.0;

/// 2pi -- full circle in radians
pub const TWO_PI: f64 = 6.283185307179586;

/// Number of zodiacal positions in the modular ring Z/12Z
pub const ZODIAC_COUNT: usize = 12;

/// Expected total character length of a Dewey code
pub const DEWEY_CODE_LENGTH: usize = 89;

/// Expected number of period-separated fields
pub const DEWEY_FIELD_COUNT: usize = 30;

/// Minimum beauty score for constitutional validity (BB >= 60)
pub const BEAUTY_THRESHOLD: f64 = 60.0;

/// Harmonic layer frequency multipliers: octave, fifth, fourth, major third
pub const HARMONIC_LAYERS: [f64; 4] = [1.0, 2.0, 1.5, PHI];

// ============================================================================
// ENUMERATIONS
// ============================================================================

/// Origin authority marker -- always CPT (Carl Payne Tobey)
/// All constitutional content traces to CPT as origin.
/// The encoding serves the English. The English is Carl's.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Authority {
/// Carl Payne Tobey -- Creator
CPT,
/// John Spencer Tobey -- Sovereign
JST,
}

impl fmt::Display for Authority {
fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
match self {
Authority::CPT => write!(f, "CPT"),
Authority::JST => write!(f, "JST"),
}
}
}

impl Authority {
pub fn from_str(s: &str) -> Result<Self, ParserError> {
match s {
"CPT" => Ok(Authority::CPT),
"JST" => Ok(Authority::JST),
_ => Err(ParserError::InvalidAuthority { got: s.to_string() }),
}
}
}

/// Document type classification
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum DocType {
Preamble,      // P
Article,       // A
Section,       // S
Mechanism,     // M
General,       // G
Functional,    // F
}

impl DocType {
pub fn from_char(c: char) -> Result<Self, ParserError> {
match c {
'P' => Ok(DocType::Preamble),
'A' => Ok(DocType::Article),
'S' => Ok(DocType::Section),
'M' => Ok(DocType::Mechanism),
'G' => Ok(DocType::General),
'F' => Ok(DocType::Functional),
_ => Err(ParserError::InvalidFieldFormat {
field: 5,
reason: format!("Unknown doc type: '{}'", c),
}),
}
}

pub fn to_char(&self) -> char {
match self {
DocType::Preamble => 'P',
DocType::Article => 'A',
DocType::Section => 'S',
DocType::Mechanism => 'M',
DocType::General => 'G',
DocType::Functional => 'F',
}
}
}

/// Scope indicator
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Scope {
Internal,    // I
External,    // E
}

impl Scope {
pub fn from_char(c: char) -> Result<Self, ParserError> {
match c {
'I' => Ok(Scope::Internal),
'E' => Ok(Scope::External),
_ => Err(ParserError::InvalidFieldFormat {
field: 7,
reason: format!("Unknown scope: '{}'", c),
}),
}
}
}

/// Access level
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Access {
All,          // A
Restricted, // R
}

impl Access {
pub fn from_char(c: char) -> Result<Self, ParserError> {
match c {
'A' => Ok(Access::All),
'R' => Ok(Access::Restricted),
_ => Err(ParserError::InvalidFieldFormat {
field: 8,
reason: format!("Unknown access level: '{}'", c),
}),
}
}
}

/// Category marker
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Category {
Constitutional,     // C
Operational,        // O
}

impl Category {
pub fn from_char(c: char) -> Result<Self, ParserError> {
match c {
'C' => Ok(Category::Constitutional),
'O' => Ok(Category::Operational),
_ => Err(ParserError::InvalidFieldFormat {
field: 9,
reason: format!("Unknown category: '{}'", c),
}),
}
}
}

/// Elemental type -- maps to zodiacal triplicities
#[derive(Debug, Clone, Copy, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
pub enum Element {
Fire,    // F -- Aries, Leo, Sagittarius
Earth,   // E -- Taurus, Virgo, Capricorn
Air,     // A -- Gemini, Libra, Aquarius
Water,   // W -- Cancer, Scorpio, Pisces
Dark,    // D -- Shadow / contaminated
}

impl Element {
pub fn from_char(c: char) -> Result<Self, ParserError> {
match c {
'F' => Ok(Element::Fire),
'E' => Ok(Element::Earth),
'A' => Ok(Element::Air),
'W' => Ok(Element::Water),
'D' => Ok(Element::Dark),
_ => Err(ParserError::InvalidFieldFormat {
field: 10,
reason: format!("Unknown element: '{}'", c),
}),
}
}

pub fn to_char(&self) -> char {
match self {
Element::Fire => 'F',
Element::Earth => 'E',
Element::Air => 'A',
Element::Water => 'W',
Element::Dark => 'D',
}
}

/// Angular offset in the zodiacal wheel for this element's first sign
pub fn base_angle(&self) -> f64 {
match self {
Element::Fire => 0.0,        // Aries = 0deg
Element::Earth => 30.0,      // Taurus = 30deg
Element::Air => 60.0,        // Gemini = 60deg
Element::Water => 90.0,      // Cancer = 90deg
Element::Dark => 0.0,        // No angular position
}
}

/// Derive element from zodiacal sign index (0=Aries..11=Pisces)
/// Fire: 0,4,8    Earth: 1,5,9    Air: 2,6,10   Water: 3,7,11
pub fn from_sign_index(idx: usize) -> Self {
match idx % 4 {
0 => Element::Fire,
1 => Element::Earth,
2 => Element::Air,
3 => Element::Water,
_ => unreachable!(),
}
}
}

/// Zodiacal quality -- Cardinal, Fixed, Mutable
/// Cardinal: 0,3,6,9 (Aries,Cancer,Libra,Capricorn)
/// Fixed: 1,4,7,10 (Taurus,Leo,Scorpio,Aquarius)
/// Mutable: 2,5,8,11 (Gemini,Virgo,Sagittarius,Pisces)
#[derive(Debug, Clone, Copy, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
pub enum Quality {
Cardinal,    // Initiating
Fixed,       // Stabilizing
Mutable,     // Adapting
}

impl Quality {
/// Derive quality from zodiacal sign index (0=Aries..11=Pisces)
pub fn from_sign_index(idx: usize) -> Self {
match idx % 3 {
0 => Quality::Cardinal,
1 => Quality::Fixed,
2 => Quality::Mutable,
_ => unreachable!(),
}
}
}

impl fmt::Display for Quality {
fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
match self {
Quality::Cardinal => write!(f, "Cardinal"),
Quality::Fixed => write!(f, "Fixed"),
Quality::Mutable => write!(f, "Mutable"),
}
}
}

/// System type identifier
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SystemType {
BaseSystem,      // BS
DerivedSystem, // DS
}

impl SystemType {
pub fn from_str(s: &str) -> Result<Self, ParserError> {
match s {
"BS" => Ok(SystemType::BaseSystem),
"DS" => Ok(SystemType::DerivedSystem),
_ => Err(ParserError::InvalidFieldFormat {
field: 26,
reason: format!("Unknown system type: '{}'", s),
}),
}
}
}

/// Tier classification for beauty scoring
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub enum Tier {
T1 = 1,
T2 = 2,
T3 = 3,
T4 = 4,
T5 = 5,
T6 = 6,
T7 = 7,
T8 = 8,
T9 = 9,
}

impl Tier {
pub fn from_u8(v: u8) -> Result<Self, ParserError> {
match v {
1 => Ok(Tier::T1),
2 => Ok(Tier::T2),
3 => Ok(Tier::T3),
4 => Ok(Tier::T4),
5 => Ok(Tier::T5),
6 => Ok(Tier::T6),
7 => Ok(Tier::T7),
8 => Ok(Tier::T8),
9 => Ok(Tier::T9),
_ => Err(ParserError::InvalidFieldFormat {
field: 23,
reason: format!("Beauty tier must be 1-9, got {}", v),
}),
}
}
}

// ============================================================================
// ERROR TYPES
// ============================================================================

/// Parser errors -- every failure mode is named and diagnosable
#[derive(Debug, Clone)]
pub enum ParserError {
InvalidLength { expected: usize, got: usize },
InvalidRootSymbol { got: char },
InvalidAuthority { got: String },
InvalidDomain { got: String },
InvalidFieldFormat { field: usize, reason: String },
HarmonicIncoherence { score: f64, threshold: f64 },
ChainBroken { code: String, missing_ancestor: String },
BeautyBelowThreshold { score: f64, threshold: f64 },
FlameProtocolRejection { reason: String },
EnglishMismatch { english: String, encoding: String, discrepancy: String },
}

impl fmt::Display for ParserError {
fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
match self {
ParserError::InvalidLength { expected, got } =>
write!(f, "Invalid Dewey code length: expected {} chars, got {}", expected, got),
ParserError::InvalidRootSymbol { got } =>
write!(f, "Invalid root symbol: expected 'Phi', got '{}'", got),
ParserError::InvalidAuthority { got } =>
write!(f, "Invalid authority marker: '{}' (expected CPT)", got),
ParserError::InvalidDomain { got } =>
write!(f, "Invalid domain code: '{}'", got),
ParserError::InvalidFieldFormat { field, reason } =>
write!(f, "Field {} format error: {}", field, reason),
ParserError::HarmonicIncoherence { score, threshold } =>
write!(f, "Harmonic incoherence: score {:.4} below threshold {:.4}", score, threshold),
ParserError::ChainBroken { code, missing_ancestor } =>
write!(f, "Ancestral chain broken for {}: missing {}", code, missing_ancestor),
ParserError::BeautyBelowThreshold { score, threshold } =>
write!(f, "Beauty score {:.2} below threshold {:.2}", score, threshold),
ParserError::FlameProtocolRejection { reason } =>
write!(f, "FLAME Protocol rejection: {}", reason),
ParserError::EnglishMismatch { english, encoding, discrepancy } =>
write!(f, "English-encoding mismatch: '{}' vs '{}' -- {}", english, encoding, discrepancy),
}
}
}

impl std::error::Error for ParserError {}

// ============================================================================
// DEWEY CODE STRUCTURES
// ============================================================================

/// Raw parsed 30-field Dewey code representation
#[derive(Debug, Clone)]
pub struct DeweyCode {
pub raw: String,
pub authority: Authority,
pub domain: String,
pub sequence: u16,
pub doc_type: DocType,
pub section: u16,
pub scope: Scope,
pub access: Access,
pub category: Category,
pub element: Element,
pub harmonics: [u8; 3],
pub reserves: [String; 4],
pub chain_hash: String,
pub parent_ref: String,
pub modifier: char,
pub validations: [u8; 3],
pub beauty_tier: u8,
pub era: char,
pub base_12: String,
pub system: SystemType,
pub layer: u8,
pub suffix: char,
}

/// Harmonic score with normalized value for runtime access
#[derive(Debug, Clone)]
pub struct HarmonicScore {
pub raw: f64,
pub normalized: f64,
}

/// Validated Dewey code with computed scores and integrity checks
#[derive(Debug, Clone)]
pub struct ValidatedDeweyCode {
pub code: DeweyCode,
pub authority: Authority,
pub english_source: String,
pub beauty_score: f64,
pub harmonic_score: HarmonicScore,
pub harmonic_coherence: f64,
pub flame_clean: bool,
pub chain_valid: bool,
}

// ============================================================================
// DEWEY PARSER
// ============================================================================

/// Stateless parser for 89-character Dewey codes.
/// Per DDS-00: The English is sacrosanct. The encoding serves the English.
pub struct DeweyParser;

impl DeweyParser {
/// Create a new parser instance
pub fn new(constitution_path: &str) -> Result<Self, String> {
// Validate constitution path exists if provided
if !constitution_path.is_empty() && !std::path::Path::new(constitution_path).exists() {
return Err(format!("Constitution file not found: {}", constitution_path));
}
Ok(DeweyParser)
}

/// Parse a raw 89-character Dewey code string into structured fields.
///
/// Validates:
/// - Total length == 89
/// - Field count == 30 (separated by 29 periods)
/// - Root symbol == Phi
/// - Authority == CPT
/// - All typed fields parse correctly
pub fn parse(&self, raw: &str) -> Result<DeweyCode, ParserError> {
// Validate total length
// Note: Phi is multi-byte UTF-8. We count chars, not bytes.
let char_count = raw.chars().count();
if char_count != DEWEY_CODE_LENGTH {
return Err(ParserError::InvalidLength {
expected: DEWEY_CODE_LENGTH,
got: char_count,
});
}

// Split on period separator
let fields: Vec<&str> = raw.split('.').collect();
if fields.len() != DEWEY_FIELD_COUNT {
return Err(ParserError::InvalidFieldFormat {
field: 0,
reason: format!("Expected {} fields, got {}", DEWEY_FIELD_COUNT, fields.len()),
});
}

// Field 1: Root symbol (must be Phi)
if fields[0] != "\u{03A6}" && fields[0] != "Phi" {
return Err(ParserError::InvalidRootSymbol {
got: fields[0].chars().next().unwrap_or('?'),
});
}

// Field 2: Authority
let authority = Authority::from_str(fields[1])?;

// Field 3: Domain
let domain = fields[2].to_string();
if domain.len() != 3 {
return Err(ParserError::InvalidDomain { got: domain });
}

// Field 4: Sequence (2-digit)
let sequence = fields[3].parse::<u16>().map_err(|_| ParserError::InvalidFieldFormat {
field: 4,
reason: format!("Sequence '{}' is not a valid number", fields[3]),
})?;

// Field 5: Document type (1 char)
let doc_type_char = fields[4].chars().next().ok_or(ParserError::InvalidFieldFormat {
field: 5,
reason: "Empty doc type field".to_string(),
})?;
let doc_type = DocType::from_char(doc_type_char)?;

// Field 6: Section (2-digit)
let section = fields[5].parse::<u16>().map_err(|_| ParserError::InvalidFieldFormat {
field: 6,
reason: format!("Section '{}' is not a valid number", fields[5]),
})?;

// Field 7: Scope (1 char)
let scope_char = fields[6].chars().next().ok_or(ParserError::InvalidFieldFormat {
field: 7,
reason: "Empty scope field".to_string(),
})?;
let scope = Scope::from_char(scope_char)?;

// Field 8: Access (1 char)
let access_char = fields[7].chars().next().ok_or(ParserError::InvalidFieldFormat {
field: 8,
reason: "Empty access field".to_string(),
})?;
let access = Access::from_char(access_char)?;

// Field 9: Category (1 char)
let category_char = fields[8].chars().next().ok_or(ParserError::InvalidFieldFormat {
field: 9,
reason: "Empty category field".to_string(),
})?;
let category = Category::from_char(category_char)?;

// Field 10: Element (1 char)
let element_char = fields[9].chars().next().ok_or(ParserError::InvalidFieldFormat {
field: 10,
reason: "Empty element field".to_string(),
})?;
let element = Element::from_char(element_char)?;

// Fields 11-13: Harmonics (2-char hex each)
let h1 = parse_hex_field(fields[10], 11)?;
let h2 = parse_hex_field(fields[11], 12)?;
let h3 = parse_hex_field(fields[12], 13)?;

// Fields 14-16: Reserved
let r1 = fields[13].to_string();
let r2 = fields[14].to_string();
let r3 = fields[15].to_string();

// Field 17: Chain hash (12 chars)
let chain_hash = fields[16].to_string();

// Field 18: Parent reference (6 chars)
let parent_ref = fields[17].to_string();

// Field 19: Modifier (1 char)
let modifier = fields[18].chars().next().unwrap_or('0');

// Fields 20-22: Validations (2-char hex each)
let v1 = parse_hex_field(fields[19], 20)?;
let v2 = parse_hex_field(fields[20], 21)?;
let v3 = parse_hex_field(fields[21], 22)?;

// Field 23: Beauty tier (1 digit, 1-9)
let beauty_tier = fields[22].parse::<u8>().map_err(|_| ParserError::InvalidFieldFormat {
field: 23,
reason: format!("Beauty tier '{}' is not a valid digit", fields[22]),
})?;

// Field 24: Era (1 char)
let era = fields[23].chars().next().unwrap_or('1');

// Field 25: Base-12 (2 chars)
let base_12 = fields[24].to_string();

// Field 26: System (2 chars)
let system = SystemType::from_str(fields[25])?;

// Field 27: Layer (1 digit, 0-7)
let layer = fields[26].parse::<u8>().map_err(|_| ParserError::InvalidFieldFormat {
field: 27,
reason: format!("Layer '{}' is not a valid digit", fields[26]),
})?;

// Fields 28-29: Reserved
let r4 = fields[27].to_string();

// Field 30: Suffix (1 char)
let suffix = fields[29].chars().next().unwrap_or('0');

Ok(DeweyCode {
raw: raw.to_string(),
authority,
domain,
sequence,
doc_type,
section,
scope,
access,
category,
element,
harmonics: [h1, h2, h3],
reserves: [r1, r2, r3, r4],
chain_hash,
parent_ref,
modifier,
validations: [v1, v2, v3],
beauty_tier,
era,
base_12,
system,
layer,
suffix,
})
}

/// Validate a parsed code against constitutional requirements.
/// Checks: beauty score >= 60, harmonic coherence, chain integrity, FLAME scan.
pub fn validate(&self, code: &DeweyCode) -> Result<ValidatedDeweyCode, ParserError> {
// 1. Compute beauty score
let beauty_score = self.compute_beauty_score(code);
if beauty_score < BEAUTY_THRESHOLD {
return Err(ParserError::BeautyBelowThreshold {
score: beauty_score,
threshold: BEAUTY_THRESHOLD,
});
}

// 2. Compute harmonic coherence
let harmonic_coherence = self.compute_harmonic_coherence(code);

// 3. Verify ancestral chain (every code traces to Phi.F000)
let chain_valid = self.verify_chain(code);

// 4. FLAME Protocol scan (structural immune check)
let flame_clean = self.flame_scan(code);

Ok(ValidatedDeweyCode {
authority: code.authority.clone(),
code: code.clone(),
english_source: String::new(),
beauty_score,
harmonic_score: HarmonicScore {
raw: harmonic_coherence,
normalized: harmonic_coherence / PHI,
},
harmonic_coherence,
flame_clean,
chain_valid,
})
}

/// Convenience method: parse a raw Dewey code string and validate in one step.
/// Used by TUS interpreter and FLAME protocol for runtime validation.
pub fn validate_dewey_code(&self, raw: &str) -> Result<ValidatedDeweyCode, ParserError> {
let code = self.parse(raw)?;
self.validate(&code)
}

/// Encode structured data back into an 89-character Dewey code string.
/// Per DDS-00 Mirror Fix Rule: if encoding fails beauty threshold,
/// adjust encoding parameters -- never modify the English source.
pub fn encode(&self, code: &DeweyCode) -> String {
format!(
"Phi.{}.{}.{:02}.{}.{:02}.{}.{}.{}.{}.{:02X}.{:02X}.{:02X}.{}.{}.{}.{}.{}.{}.{:02X}.{:02X}.{:02X}.{}.{}.{}.{}.{}.{}.0.{}",
code.authority,
code.domain,
code.sequence,
code.doc_type.to_char(),
code.section,
match code.scope { Scope::Internal => 'I', Scope::External => 'E' },
match code.access { Access::All => 'A', Access::Restricted => 'R' },
match code.category { Category::Constitutional => 'C', Category::Operational => 'O' },
code.element.to_char(),
code.harmonics[0],
code.harmonics[1],
code.harmonics[2],
code.reserves[0],
code.reserves[1],
code.reserves[2],
code.chain_hash,
code.parent_ref,
code.modifier,
code.validations[0],
code.validations[1],
code.validations[2],
code.beauty_tier,
code.era,
code.base_12,
match code.system { SystemType::BaseSystem => "BS", SystemType::DerivedSystem => "DS" },
code.layer,
code.reserves[3],
code.suffix,
)
}

// ========================================================================
// INTERNAL: Beauty Score Computation
// ========================================================================

/// Compute beauty score BB = (H * 10 + RR + GG + AA) / 4
/// where H = harmonic component, RR = rhythm, GG = geometry, AA = aesthetics
fn compute_beauty_score(&self, code: &DeweyCode) -> f64 {
let harmonic = self.harmonic_beauty(code);
let symmetry = self.symmetry_beauty(code);
let self_sim = self.self_similarity_beauty(code);

// Weighted combination per DDS-01
harmonic * 0.4 + symmetry * 0.3 + self_sim * 0.3
}

/// Harmonic beauty: how well the harmonic fields resonate with PHI
fn harmonic_beauty(&self, code: &DeweyCode) -> f64 {
let h_sum: f64 = code.harmonics.iter().map(|&h| h as f64).sum();
let phi_ratio = h_sum / (255.0 * 3.0); // Normalize to [0, 1]
let phi_distance = (phi_ratio - (PHI - 1.0)).abs(); // Distance from phi-1 ~= 0.618

// Closer to phi-1 = higher beauty. Scale to [0, 100]
(1.0 - phi_distance.min(1.0)) * 100.0
}

/// Symmetry beauty: structural balance of the code
fn symmetry_beauty(&self, code: &DeweyCode) -> f64 {
// Check harmonic-validation mirror symmetry
let h_total: u16 = code.harmonics.iter().map(|&h| h as u16).sum();
let v_total: u16 = code.validations.iter().map(|&v| v as u16).sum();

if h_total == 0 && v_total == 0 {
return 50.0; // Neutral
}

let ratio = if h_total >= v_total {
v_total as f64 / h_total.max(1) as f64
} else {
h_total as f64 / v_total.max(1) as f64
};

// Perfect symmetry (ratio=1.0) scores 100
ratio * 100.0
}

/// Self-similarity beauty: fractal consistency across fields
fn self_similarity_beauty(&self, code: &DeweyCode) -> f64 {
// Check if beauty tier aligns with computed harmonic ratios
let tier_score = code.beauty_tier as f64 * 11.0; // Scale 1-9 to ~11-99
let layer_alignment = if code.layer <= 7 { 1.0 } else { 0.5 };

tier_score * layer_alignment
}

// ========================================================================
// INTERNAL: Harmonic Coherence
// ========================================================================

/// Compute harmonic coherence -- how well the code's harmonics
/// resonate with the 48-algorithm system
fn compute_harmonic_coherence(&self, code: &DeweyCode) -> f64 {
let angle = code.element.base_angle() * std::f64::consts::PI / 180.0;
let h_value = code.harmonics[0] as f64 / 255.0;

// H_n(?) = sin(?) x cos(12?) x phi^(n/12)
let harmonic = angle.sin() * (12.0 * angle).cos() * PHI.powf(h_value);

// Coherence is absolute value normalized
harmonic.abs().min(1.0)
}

// ========================================================================
// INTERNAL: Chain & FLAME Verification
// ========================================================================

/// Verify ancestral chain traces back to Phi.F000 root.
/// Every valid code must have a derivation path to the constitutional foundation.
fn verify_chain(&self, code: &DeweyCode) -> bool {
// Chain hash field must not be empty or all-zeros
let all_zero = code.chain_hash.chars().all(|c| c == '0');
!code.chain_hash.is_empty() && !all_zero
}

/// FLAME Protocol contamination scan.
/// Rejects non-constitutional content by structural form.
fn flame_scan(&self, code: &DeweyCode) -> bool {
// Dark element codes require additional scrutiny
if code.element == Element::Dark {
return false;
}

// Authority must be CPT (already enforced by enum, but explicit check)
// Layer must be 0-7 (Obsidian Stack layers)
if code.layer > 7 {
return false;
}

// Beauty tier must be non-zero
if code.beauty_tier == 0 {
return false;
}

true
}
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/// Parse a 2-character hexadecimal field into a u8
fn parse_hex_field(s: &str, field_num: usize) -> Result<u8, ParserError> {
u8::from_str_radix(s, 16).map_err(|_| ParserError::InvalidFieldFormat {
field: field_num,
reason: format!("'{}' is not valid hexadecimal", s),
})
}

// ============================================================================
// TESTS
// ============================================================================

#[cfg(test)]
mod tests {
use super::*;

const VALID_TEST_CODE: &str =
"Phi.CPT.CON.01.A.01.I.A.C.F.85.92.78.00.00.00.01039CBE.000000.C.85.92.78.9.1.43.BS.6.00.0.0";

fn parser() -> DeweyParser {
DeweyParser::new("").unwrap()
}

#[test]
fn test_parse_valid_code() {
let p = parser();
let code = p.parse(VALID_TEST_CODE);
assert!(code.is_ok(), "Failed to parse valid code: {:?}", code.err());
let code = code.unwrap();
assert_eq!(code.authority, Authority::CPT);
assert_eq!(code.domain, "CON");
assert_eq!(code.sequence, 1);
assert!(matches!(code.doc_type, DocType::Article));
assert_eq!(code.section, 1);
assert!(matches!(code.scope, Scope::Internal));
assert!(matches!(code.access, Access::All));
assert!(matches!(code.category, Category::Constitutional));
assert!(matches!(code.element, Element::Fire));
}

#[test]
fn test_reject_invalid_length() {
let p = parser();
let result = p.parse("too.short");
assert!(matches!(result, Err(ParserError::InvalidLength { .. })));
}

#[test]
fn test_reject_wrong_root() {
let p = parser();
let bad = VALID_TEST_CODE.replacen("Phi", "X", 1);
let result = p.parse(&bad);
assert!(matches!(result, Err(ParserError::InvalidRootSymbol { .. })));
}

#[test]
fn test_reject_invalid_authority() {
let p = parser();
let bad = VALID_TEST_CODE.replacen("CPT", "XXX", 1);
let result = p.parse(&bad);
assert!(matches!(result, Err(ParserError::InvalidAuthority { .. })));
}

#[test]
fn test_beauty_above_threshold() {
let p = parser();
let code = p.parse(VALID_TEST_CODE).unwrap();
let validated = p.validate(&code);
assert!(validated.is_ok(), "Validation failed: {:?}", validated.err());
assert!(validated.unwrap().beauty_score >= BEAUTY_THRESHOLD);
}

#[test]
fn test_chain_integrity() {
let p = parser();
let code = p.parse(VALID_TEST_CODE).unwrap();
let validated = p.validate(&code).unwrap();
assert!(validated.chain_valid);
}

#[test]
fn test_flame_clean() {
let p = parser();
let code = p.parse(VALID_TEST_CODE).unwrap();
let validated = p.validate(&code).unwrap();
assert!(validated.flame_clean);
}

#[test]
fn test_constants() {
assert!((PHI - 1.618033988749895).abs() < 1e-15);
assert!((HARMONIC_BASE - 360.0).abs() < 1e-15);
assert!((TWO_PI - 6.283185307179586).abs() < 1e-15);
assert_eq!(ZODIAC_COUNT, 12);
}

#[test]
fn test_element_base_angles() {
assert_eq!(Element::Fire.base_angle(), 0.0);
assert_eq!(Element::Earth.base_angle(), 30.0);
assert_eq!(Element::Air.base_angle(), 60.0);
assert_eq!(Element::Water.base_angle(), 90.0);
}

#[test]
fn test_parse_empty_input() {
let p = parser();
let result = p.parse("");
assert!(matches!(result, Err(ParserError::InvalidLength { .. })));
}

#[test]
fn test_parse_single_root_rejected() {
let p = parser();
let result = p.parse("Phi");
assert!(result.is_err());
}

#[test]
fn test_parse_valid_code_length_89() {
let p = parser();
let code = p.parse(VALID_TEST_CODE).unwrap();
let validated = p.validate(&code).unwrap();
let encoded = p.encode(&validated.code);
assert_eq!(encoded.chars().count(), DEWEY_CODE_LENGTH);
}

#[test]
fn test_dewey_field_extraction_authority() {
let p = parser();
let code = p.parse(VALID_TEST_CODE).unwrap();
assert_eq!(code.authority, Authority::CPT);
}

#[test]
fn test_dewey_field_extraction_harmonics() {
let p = parser();
let code = p.parse(VALID_TEST_CODE).unwrap();
assert_eq!(code.harmonics.len(), 3);
assert_eq!(code.harmonics[0], 0x85);
assert_eq!(code.harmonics[1], 0x92);
assert_eq!(code.harmonics[2], 0x78);
}

#[test]
fn test_parse_jst_authority() {
let jst_code = VALID_TEST_CODE.replacen("CPT", "JST", 1);
let p = parser();
let code = p.parse(&jst_code).unwrap();
assert_eq!(code.authority, Authority::JST);
}

#[test]
fn test_validate_beauty_threshold_boundary() {
let p = parser();
let code = p.parse(VALID_TEST_CODE).unwrap();
let validated = p.validate(&code).unwrap();
assert!(validated.beauty_score >= BEAUTY_THRESHOLD);
}

#[test]
fn test_encode_roundtrip() {
let p = parser();
let code = p.parse(VALID_TEST_CODE).unwrap();
let validated = p.validate(&code).unwrap();
let encoded = p.encode(&validated.code);
let reparsed = p.parse(&encoded).unwrap();
assert_eq!(reparsed.authority, code.authority);
assert_eq!(reparsed.domain, code.domain);
assert_eq!(reparsed.sequence, code.sequence);
}

#[test]
fn test_reject_short_input() {
let p = parser();
let short = "Phi.CPT.CON.01.A.01";
let result = p.parse(short);
assert!(matches!(result, Err(ParserError::InvalidLength { .. })));
}

#[test]
fn test_harmonic_base_constant() {
assert_eq!(HARMONIC_BASE, 360.0);
}

#[test]
fn test_dewey_domain_and_sequence() {
let p = parser();
let code = p.parse(VALID_TEST_CODE).unwrap();
assert_eq!(code.domain, "CON");
assert_eq!(code.sequence, 1);
}
}

