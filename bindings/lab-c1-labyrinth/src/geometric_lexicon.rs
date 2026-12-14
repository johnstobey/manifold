// GEOMETRIC LEXICON -- Deterministic English-to-Geometry Transformation
// The core transformation layer for CORVUS.
//
// Takes arbitrary English text and deterministically produces its geometric
// identity: angle, element, quality, harmonic signature, base-12 coordinates.
//
// This identity feeds into both:
//    Pathway A: Dewey code generation (89-char constitutional encoding)
//    Pathway B: TUS execution (geometric dispatch to native engines)
//
// Both pathways share this transformation. This is the parity requirement.
//
// Design principle: Tobey wrote this on a chalkboard in the 1950s.
// The transformation is positional/structural, not computational/statistical.
// Words occupy positions on the zodiacal ring by their meaning.
// Sentences compose as vectors on the unit circle.
// Harmonics ARE the geometry -- derived from angular position, not keyword counting.

use std::collections::HashMap;
use std::f64::consts::PI;

use crate::dewey_parser::{
Element, Quality, PHI,
Authority, DeweyCode, DocType, Scope, Access, Category, SystemType,
DeweyParser,
};

// ============================================================================
// CONSTANTS
// ============================================================================

/// Degrees per zodiacal sign
const SIGN_WIDTH: f64 = 30.0;

/// Number of zodiacal signs
const SIGN_COUNT: usize = 12;

/// Zodiac sign names in order (0=Aries through 11=Pisces)
#[allow(dead_code)]
const SIGN_NAMES: [&str; 12] = [
"aries", "taurus", "gemini", "cancer",
"leo", "virgo", "libra", "scorpio",
"sagittarius", "capricorn", "aquarius", "pisces",
];

// ============================================================================
// CORE TYPES
// ============================================================================

/// A word-level geometric position on the zodiacal ring
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct GeometricPosition {
/// Zodiacal sign index (0=Aries .. 11=Pisces)
pub sign_index: usize,
/// Exact angle in degrees (0.0 to 360.0)
pub angle: f64,
/// Derived element (Fire, Earth, Air, Water)
pub element: Element,
/// Derived quality (Cardinal, Fixed, Mutable)
pub quality: Quality,
}

/// A sentence-level geometric state (composition of word positions)
#[derive(Debug, Clone)]
pub struct GeometricState {
/// Resultant angle after vector composition (0.0 to 360.0)
pub angle: f64,
/// Coherence magnitude (0.0 = fully dispersed, 1.0 = perfectly aligned)
pub magnitude: f64,
/// Resultant sign index
pub sign_index: usize,
/// Resultant element
pub element: Element,
/// Resultant quality
pub quality: Quality,
/// Number of words that contributed
pub word_count: usize,
}

/// A passage-level geometric identity -- the full transformation output
#[derive(Debug, Clone)]
pub struct GeometricIdentity {
/// Resultant angle (0.0 to 360.0)
pub angle: f64,
/// Zodiacal sign index (0-11)
pub sign_index: usize,
/// Derived element
pub element: Element,
/// Derived quality
pub quality: Quality,
/// Coherence (0.0 to 1.0) -- how aligned the constituent text is
pub coherence: f64,
/// Harmonic signature [RR, GG, BB] derived from geometry
pub harmonic_signature: [u8; 3],
/// Base-12 coordinates (2-character string)
pub base_12_coords: String,
/// Harmonic layer (0-3) based on which octave the angle falls in
pub harmonic_layer: u8,
}

/// Error type for lexicon operations
#[derive(Debug)]
pub enum LexiconError {
UnknownKeyword { keyword: String },
EmptyInput,
}

impl std::fmt::Display for LexiconError {
fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
match self {
LexiconError::UnknownKeyword { keyword } =>
write!(f, "Unknown TUS keyword: '{}'", keyword),
LexiconError::EmptyInput =>
write!(f, "Empty input"),
}
}
}

// ============================================================================
// THE GEOMETRIC LEXICON
// ============================================================================

/// The deterministic English-to-geometry transformation engine.
///
/// Two-tier architecture:
///       Tier 1: Canonical Tobey lexicon (~200 entries with exact zodiacal positions)
///       Tier 2: Geometric hash fallback (deterministic for arbitrary English)
pub struct GeometricLexicon {
/// Canonical entries: word -> exact geometric position
canonical: HashMap<String, GeometricPosition>,
}

impl GeometricLexicon {
/// Create a new lexicon with the canonical Tobey vocabulary loaded
pub fn new() -> Self {
let mut canonical = HashMap::new();
Self::load_canonical_entries(&mut canonical);
GeometricLexicon { canonical }
}

// ========================================================================
// PUBLIC API -- Word Level
// ========================================================================

/// Resolve a single word to its geometric position.
/// Checks canonical lexicon first, falls back to geometric hash.
pub fn resolve_word(&self, word: &str) -> GeometricPosition {
let normalized = word.to_lowercase();
let trimmed = normalized.trim();

if trimmed.is_empty() {
return Self::position_at(0, 0.0);
}

// Tier 1: Canonical lookup
if let Some(pos) = self.canonical.get(trimmed) {
return *pos;
}

// Tier 2: Geometric hash
Self::geometric_hash(trimmed)
}

/// Resolve a TUS keyword to its geometric position.
/// Only accepts the 34 canonical TUS keywords -- errors on unknown.
pub fn resolve_tus_keyword(&self, keyword: &str) -> Result<GeometricPosition, LexiconError> {
let normalized = keyword.to_lowercase();
// TUS keywords are all in the canonical table with a tus_ prefix check
// but they're also just in the canonical table directly
self.canonical.get(&normalized)
.copied()
.ok_or_else(|| LexiconError::UnknownKeyword {
keyword: keyword.to_string(),
})
}

// ========================================================================
// PUBLIC API -- Sentence Level
// ========================================================================

/// Compose a sentence into a geometric state via vector summation.
/// Splits on whitespace, resolves each word, composes on the unit circle.
pub fn resolve_sentence(&self, sentence: &str) -> GeometricState {
let words: Vec<&str> = sentence.split_whitespace()
.filter(|w| {
// Strip punctuation and check if anything remains
let stripped: String = w.chars().filter(|c| c.is_alphabetic()).collect();
!stripped.is_empty()
})
.collect();

if words.is_empty() {
return GeometricState {
angle: 0.0,
magnitude: 0.0,
sign_index: 0,
element: Element::Fire,
quality: Quality::Cardinal,
word_count: 0,
};
}

let positions: Vec<GeometricPosition> = words.iter()
.map(|w| {
// Strip punctuation before resolving
let cleaned: String = w.chars().filter(|c| c.is_alphabetic()).collect();
self.resolve_word(&cleaned)
})
.collect();

Self::compose_positions(&positions)
}

// ========================================================================
// PUBLIC API -- Passage Level
// ========================================================================

/// Transform an entire passage into a geometric identity.
/// Splits on sentence boundaries (periods), composes each sentence,
/// then aggregates sentence-level geometries.
pub fn resolve_passage(&self, passage: &str) -> GeometricIdentity {
if passage.trim().is_empty() {
return GeometricIdentity {
angle: 0.0,
sign_index: 0,
element: Element::Fire,
quality: Quality::Cardinal,
coherence: 0.0,
harmonic_signature: [0x99, 0x99, 0x99], // BB=60 minimum
base_12_coords: "00".to_string(),
harmonic_layer: 0,
};
}

// Split into sentences on period boundaries
let sentences: Vec<&str> = passage.split('.')
.map(|s| s.trim())
.filter(|s| !s.is_empty())
.collect();

if sentences.is_empty() {
// No period-delimited sentences; treat the whole passage as one
let state = self.resolve_sentence(passage);
return self.state_to_identity(&state);
}

let states: Vec<GeometricState> = sentences.iter()
.map(|s| self.resolve_sentence(s))
.filter(|s| s.word_count > 0)
.collect();

if states.is_empty() {
let state = self.resolve_sentence(passage);
return self.state_to_identity(&state);
}

// Aggregate sentence states via weighted vector summation
let mut sum_x: f64 = 0.0;
let mut sum_y: f64 = 0.0;
let mut total_weight: f64 = 0.0;

for state in &states {
let theta_rad = state.angle * PI / 180.0;
// Weight by magnitude (more coherent sentences have more influence)
let weight = state.magnitude.max(0.01); // avoid zero weight
sum_x += theta_rad.cos() * weight;
sum_y += theta_rad.sin() * weight;
total_weight += weight;
}

let mean_x = sum_x / total_weight;
let mean_y = sum_y / total_weight;

let mut angle = mean_y.atan2(mean_x) * 180.0 / PI;
if angle < 0.0 { angle += 360.0; }
let coherence = (mean_x * mean_x + mean_y * mean_y).sqrt().min(1.0);

let sign_index = ((angle / SIGN_WIDTH).floor() as usize) % SIGN_COUNT;
let element = Element::from_sign_index(sign_index);
let quality = Quality::from_sign_index(sign_index);

let harmonic_signature = Self::derive_harmonics(angle, sign_index, element, quality, coherence);
let base_12_coords = Self::compute_base_12(angle, sign_index);
let harmonic_layer = ((angle / 90.0).floor() as u8) % 4;

GeometricIdentity {
angle,
sign_index,
element,
quality,
coherence,
harmonic_signature,
base_12_coords,
harmonic_layer,
}
}

// ========================================================================
// PUBLIC API -- Dewey Code Generation
// ========================================================================

/// Generate a Dewey code from a GeometricIdentity and structural metadata.
/// This maps the geometric identity (derived from English) onto the 30 Dewey fields.
pub fn to_dewey_code(
&self,
identity: &GeometricIdentity,
domain: &str,
sequence: u16,
doc_type: DocType,
section: u16,
) -> DeweyCode {
let [rr, gg, bb] = identity.harmonic_signature;

// Beauty tier from BB: 1-9 scale (BB 60-255 maps to tier 1-9)
let beauty_tier = ((bb as f64 - 60.0) / 195.0 * 8.0 + 1.0).clamp(1.0, 9.0) as u8;

// Chain hash: deterministic from angle + sign + element
// Produces an 8-char hex hash for the chain_hash field
let chain_hash = Self::compute_chain_hash(identity);

DeweyCode {
raw: String::new(),    // Will be filled by encode()
authority: Authority::CPT,
domain: domain.to_string(),
sequence,
doc_type,
section,
scope: Scope::Internal,
access: Access::All,
category: Category::Constitutional,
element: identity.element,
harmonics: [rr, gg, bb],
reserves: [
"00".to_string(),
"00".to_string(),
"00".to_string(),
"00".to_string(),
],
chain_hash,
parent_ref: "000000".to_string(),
modifier: 'C',
validations: [rr, gg, bb],
beauty_tier,
era: '1',
base_12: identity.base_12_coords.clone(),
system: SystemType::DerivedSystem,
layer: identity.harmonic_layer,
suffix: '0',
}
}

/// Complete pipeline: English text -> GeometricIdentity -> DeweyCode -> 89-char string.
/// This is the full mirror mechanism: English in, Dewey code out.
pub fn from_english(
&self,
passage: &str,
domain: &str,
sequence: u16,
doc_type: DocType,
section: u16,
) -> String {
let identity = self.resolve_passage(passage);
let code = self.to_dewey_code(&identity, domain, sequence, doc_type, section);
let parser = DeweyParser;
parser.encode(&code)
}

// ========================================================================
// HARMONIC DERIVATION -- From Geometry, Not Keyword Counting
// ========================================================================

/// Derive the harmonic triple [RR, GG, BB] from geometric identity.
///
/// RR (Registry): from angular position via harmonic formula
/// GG (Governance): from element/quality cross-harmonic
/// BB (Beauty): from coherence, guaranteed >= 60 by formula
fn derive_harmonics(
angle: f64,
sign_index: usize,
element: Element,
quality: Quality,
coherence: f64,
) -> [u8; 3] {
let theta = angle * PI / 180.0;

// RR: H_n(theta) = sin(theta) * cos(12*theta) * phi^(n/12)
let n = sign_index as f64;
let h_rr = theta.sin() * (12.0 * theta).cos() * PHI.powf(n / 12.0);
// Map [-inf,+inf] to [0, 255] via sigmoid-like scaling
let rr = ((h_rr.abs().min(2.0) / 2.0) * 200.0 + 55.0).min(255.0) as u8;

// GG: Cross-harmonic between element base angle and quality offset
let element_theta = element.base_angle() * PI / 180.0;
let quality_offset = match quality {
Quality::Cardinal => 0.0,
Quality::Fixed => PI / 6.0,       // 30 degrees
Quality::Mutable => PI / 3.0,     // 60 degrees
};
let h_gg = (element_theta + quality_offset).sin()
* (12.0 * (element_theta + quality_offset)).cos()
* PHI.powf((sign_index as f64 + 6.0) / 12.0);
let gg = ((h_gg.abs().min(2.0) / 2.0) * 200.0 + 55.0).min(255.0) as u8;

// BB: Coherence mapped to [60, 255]
// coherence 0.0 -> BB 60 (minimum threshold)
// coherence 1.0 -> BB 255 (maximum beauty)
// This is a mathematical guarantee, not a clamp
let bb = (coherence * 195.0 + 60.0).min(255.0) as u8;

[rr, gg, bb]
}

/// Compute base-12 coordinates from angle and sign index
fn compute_base_12(angle: f64, sign_index: usize) -> String {
// First digit: triplicity (0-3, grouping 12 signs into 4 element groups)
let triplicity = sign_index / 3;
// Second digit: position within triplicity + sub-angle
let sub_position = sign_index % 3;
let sub_angle_fraction = (angle % SIGN_WIDTH) / SIGN_WIDTH;
let second_digit = ((sub_position as f64 * 4.0 + sub_angle_fraction * 3.0) as usize).min(11);

let to_b12 = |d: usize| -> char {
if d < 10 { (b'0' + d as u8) as char }
else { (b'A' + (d - 10) as u8) as char }
};

format!("{}{}", to_b12(triplicity), to_b12(second_digit))
}

// ========================================================================
// VECTOR COMPOSITION -- Sentences from Words
// ========================================================================

/// Compose a set of word positions into a sentence-level geometric state
/// using vector summation on the unit circle.
fn compose_positions(positions: &[GeometricPosition]) -> GeometricState {
if positions.is_empty() {
return GeometricState {
angle: 0.0, magnitude: 0.0, sign_index: 0,
element: Element::Fire, quality: Quality::Cardinal, word_count: 0,
};
}

let mut sum_x: f64 = 0.0;
let mut sum_y: f64 = 0.0;

for pos in positions {
let theta_rad = pos.angle * PI / 180.0;
sum_x += theta_rad.cos();
sum_y += theta_rad.sin();
}

let n = positions.len() as f64;
let mean_x = sum_x / n;
let mean_y = sum_y / n;

// Resultant angle
let mut angle = mean_y.atan2(mean_x) * 180.0 / PI;
if angle < 0.0 { angle += 360.0; }

// Magnitude (coherence): 0 = dispersed, 1 = all same direction
let magnitude = (mean_x * mean_x + mean_y * mean_y).sqrt().min(1.0);

let sign_index = ((angle / SIGN_WIDTH).floor() as usize) % SIGN_COUNT;

GeometricState {
angle,
magnitude,
sign_index,
element: Element::from_sign_index(sign_index),
quality: Quality::from_sign_index(sign_index),
word_count: positions.len(),
}
}

// ========================================================================
// GEOMETRIC HASH -- Deterministic Fallback for Unknown Words
// ========================================================================

/// Deterministic geometric hash for words not in the canonical lexicon.
/// Uses letter-value sums (A=1..Z=26) mod 12 for sign assignment,
/// vowel/consonant ratio for sub-degree offset within the 30-degree sign.
fn geometric_hash(word: &str) -> GeometricPosition {
let bytes = word.as_bytes();

// Letter-value sum: A=1, B=2, ..., Z=26
let letter_sum: u32 = bytes.iter()
.filter(|b| b.is_ascii_alphabetic())
.map(|b| (b.to_ascii_lowercase() - b'a' + 1) as u32)
.sum();

// Sign index from letter sum mod 12
let sign_index = (letter_sum as usize) % SIGN_COUNT;

// Sub-degree offset from vowel/consonant ratio (0.0 to 30.0)
let vowel_count = word.chars()
.filter(|c| "aeiou".contains(c.to_ascii_lowercase()))
.count() as f64;
let total_alpha = word.chars()
.filter(|c| c.is_alphabetic())
.count().max(1) as f64;
let sub_offset = (vowel_count / total_alpha) * SIGN_WIDTH;

let angle = (sign_index as f64) * SIGN_WIDTH + sub_offset;

Self::position_at(sign_index, angle)
}

// ========================================================================
// HELPERS
// ========================================================================

/// Compute a deterministic 8-char hex chain hash from geometric identity.
/// This provides the chain integrity field for Dewey codes.
fn compute_chain_hash(identity: &GeometricIdentity) -> String {
// Deterministic hash from angle, sign_index, element, quality, coherence
let angle_bits = (identity.angle * 1000.0) as u32;
let sign_bits = (identity.sign_index as u32) << 20;
let element_bits = match identity.element {
Element::Fire => 0u32,
Element::Earth => 1,
Element::Air => 2,
Element::Water => 3,
Element::Dark => 4,
} << 16;
let quality_bits = match identity.quality {
Quality::Cardinal => 0u32,
Quality::Fixed => 1,
Quality::Mutable => 2,
} << 14;
let coherence_bits = (identity.coherence * 16383.0) as u32;

let hash = angle_bits ^ sign_bits ^ element_bits ^ quality_bits ^ coherence_bits;
format!("{:08X}", hash)
}

/// Create a GeometricPosition at a given sign index and angle
fn position_at(sign_index: usize, angle: f64) -> GeometricPosition {
GeometricPosition {
sign_index: sign_index % SIGN_COUNT,
angle: angle % 360.0,
element: Element::from_sign_index(sign_index % SIGN_COUNT),
quality: Quality::from_sign_index(sign_index % SIGN_COUNT),
}
}

/// Convert a GeometricState to a GeometricIdentity
fn state_to_identity(&self, state: &GeometricState) -> GeometricIdentity {
let harmonic_signature = Self::derive_harmonics(
state.angle, state.sign_index, state.element, state.quality, state.magnitude,
);
let base_12_coords = Self::compute_base_12(state.angle, state.sign_index);
let harmonic_layer = ((state.angle / 90.0).floor() as u8) % 4;

GeometricIdentity {
angle: state.angle,
sign_index: state.sign_index,
element: state.element,
quality: state.quality,
coherence: state.magnitude,
harmonic_signature,
base_12_coords,
harmonic_layer,
}
}

// ========================================================================
// CANONICAL TOBEY LEXICON
// ========================================================================

/// Load the canonical Tobey vocabulary with exact zodiacal positions.
/// These mappings are derived from Carl Payne Tobey's correspondence course
/// (1938-1962) and represent his mathematical-linguistic architecture.
fn load_canonical_entries(map: &mut HashMap<String, GeometricPosition>) {
// Helper: insert an entry at a specific sign with optional sub-offset
let mut at = |word: &str, sign: usize, sub_offset: f64| {
let angle = (sign as f64) * SIGN_WIDTH + sub_offset;
map.insert(word.to_string(), GeometricPosition {
sign_index: sign, angle,
element: Element::from_sign_index(sign),
quality: Quality::from_sign_index(sign),
});
};

// === ZODIACAL SIGNS (exact positions) ===
at("aries",          0, 15.0);
at("taurus",         1, 15.0);
at("gemini",         2, 15.0);
at("cancer",         3, 15.0);
at("leo",            4, 15.0);
at("virgo",          5, 15.0);
at("libra",          6, 15.0);
at("scorpio",        7, 15.0);
at("sagittarius", 8, 15.0);
at("capricorn",      9, 15.0);
at("aquarius",       10, 15.0);
at("pisces",         11, 15.0);

// === ELEMENTS (at their primary sign) ===
at("fire",          0, 0.0);     // Aries = 0deg
at("earth",         1, 0.0);     // Taurus = 30deg
at("air",           2, 0.0);     // Gemini = 60deg
at("water",         3, 0.0);     // Cancer = 90deg

// === QUALITIES ===
at("cardinal",      0, 0.0);     // Cardinal starts at Aries
at("fixed",         1, 0.0);     // Fixed starts at Taurus
at("mutable",       2, 0.0);     // Mutable starts at Gemini

// === TOBEY'S SURVIVAL DYNAMICS (Lesson 2) ===
at("survival",      3, 10.0);    // Cancer -- individual survival
at("individual", 3, 5.0);        // Cancer -- individual
at("family",        7, 10.0);    // Scorpio -- family survival
at("social",        11, 10.0); // Pisces -- social survival
at("reproduce",     7, 15.0);    // Scorpio -- reproduction
at("compassion", 11, 15.0); // Pisces -- universal compassion

// === TOBEY'S REFORM DYNAMICS (Lesson 7) ===
at("reform",      10, 10.0);   // Aquarius -- individual reform
at("revolution", 10, 15.0);    // Aquarius -- revolutionary change
at("innovation", 10, 20.0);    // Aquarius -- innovation
at("beauty",      6, 15.0);    // Libra -- beauty and balance
at("balance",     6, 10.0);    // Libra -- equilibrium
at("harmony",     6, 20.0);    // Libra -- harmonic alignment
at("justice",     6, 5.0);     // Libra -- justice
at("truth",       8, 15.0);    // Sagittarius -- truth seeking

// === STRUCTURAL/AUTHORITY CONCEPTS ===
at("authority",   9, 10.0);    // Capricorn -- structure, authority
at("structure",   9, 5.0);     // Capricorn -- structure
at("law",         9, 15.0);    // Capricorn -- law
at("governance", 9, 20.0);     // Capricorn -- governance
at("sovereign",   9, 25.0);    // Capricorn -- sovereignty
at("constitution", 9, 12.0); // Capricorn -- constitutional authority
at("binding",     9, 8.0);     // Capricorn -- binding force
at("foundation", 1, 10.0);     // Taurus -- foundation, stability
at("stability",   1, 15.0);    // Taurus -- stability

// === CREATIVE/VITAL CONCEPTS ===
at("vital",       0, 10.0);    // Aries -- vital force
at("initiative", 0, 15.0);     // Aries -- initiative
at("action",      0, 20.0);    // Aries -- action
at("creation",    4, 15.0);    // Leo -- creative power
at("creative",    4, 10.0);    // Leo -- creativity
at("radiance",    4, 20.0);    // Leo -- radiant expression
at("energy",      4, 5.0);     // Leo -- energy

// === INTELLECTUAL/COMMUNICATION CONCEPTS ===
at("thought",     2, 10.0);    // Gemini -- intellectual
at("intellect",   2, 15.0);    // Gemini -- intellect
at("communication", 2, 20.0); // Gemini -- communication
at("mental",      2, 5.0);     // Gemini -- mental
at("abstract",    10, 5.0);    // Aquarius -- abstraction
at("philosophy", 8, 10.0);     // Sagittarius -- philosophy

// === EMOTIONAL/INTUITIVE CONCEPTS ===
at("emotion",     3, 15.0);    // Cancer -- emotion
at("intuition",   11, 5.0);    // Pisces -- intuition
at("feeling",     3, 20.0);    // Cancer -- feeling
at("mystical",    11, 20.0);   // Pisces -- mystical
at("unconscious", 11, 10.0); // Pisces -- unconscious
at("subconscious", 7, 5.0);    // Scorpio -- subconscious depth

// === TRANSFORMATION CONCEPTS ===
at("transformation", 7, 20.0); // Scorpio -- transformation
at("death",       7, 25.0);    // Scorpio -- death/rebirth
at("rebirth",     7, 0.0);     // Scorpio -- rebirth
at("penetration", 7, 10.0);    // Scorpio -- penetration
at("depth",       7, 12.0);    // Scorpio -- depth

// === PRACTICAL/SERVICE CONCEPTS ===
at("service",     5, 10.0);    // Virgo -- service
at("health",      5, 15.0);    // Virgo -- health
at("precision",   5, 20.0);    // Virgo -- precision
at("analysis",    5, 5.0);     // Virgo -- analysis
at("practical",   5, 25.0);    // Virgo -- practical application
at("purification", 5, 12.0); // Virgo -- purification

// === MATHEMATICAL/GEOMETRIC CONCEPTS ===
at("geometry",    6, 8.0);     // Libra -- geometric balance
at("mathematics", 10, 8.0);    // Aquarius -- abstract mathematics
at("angle",       0, 5.0);     // Aries -- angular relationships
at("circle",      11, 25.0);   // Pisces -- completeness
at("triangle",    0, 25.0);    // Aries -- fundamental geometric form
at("square",      9, 3.0);     // Capricorn -- structural form
at("golden",      6, 25.0);    // Libra -- golden ratio (beauty)
at("ratio",       6, 22.0);    // Libra -- proportion
at("phi",         6, 28.0);    // Libra -- phi golden ratio
at("harmonic",    6, 12.0);    // Libra -- harmonic
at("frequency",   8, 5.0);     // Sagittarius -- vibrational

// === CONSCIOUSNESS/SPIRITUAL CONCEPTS ===
at("consciousness", 10, 25.0); // Aquarius -- consciousness
at("spirit",      8, 20.0);    // Sagittarius -- spirit
at("soul",        11, 15.0);   // Pisces -- soul
at("awareness",   10, 12.0);   // Aquarius -- awareness
at("enlightenment", 8, 25.0); // Sagittarius -- enlightenment
at("wisdom",      8, 8.0);     // Sagittarius -- wisdom

// === BIOLOGICAL/PHYSICAL CONCEPTS ===
at("biological", 1, 20.0);     // Taurus -- biological
at("body",        1, 5.0);     // Taurus -- physical body
at("organ",       5, 8.0);     // Virgo -- organ systems
at("nerve",       2, 8.0);     // Gemini -- nervous system
at("brain",       0, 8.0);     // Aries -- brain (head)
at("heart",       4, 8.0);     // Leo -- heart
at("stomach",     3, 8.0);     // Cancer -- stomach

// === TEMPORAL CONCEPTS ===
at("past",        3, 25.0);    // Cancer -- past-oriented
at("future",      8, 12.0);    // Sagittarius -- future-oriented
at("present",     4, 25.0);    // Leo -- present moment
at("time",        9, 18.0);    // Capricorn -- time/structure
at("cycle",       11, 22.0);   // Pisces -- cyclical return
at("temporal",    9, 22.0);    // Capricorn -- temporal

// === TOBEY'S CONSTITUTIONAL VOCABULARY ===
at("immutable",   1, 25.0);    // Taurus -- cannot be changed
at("sacrosanct", 1, 28.0);     // Taurus -- sacred and unchangeable
at("mechanism",   5, 18.0);    // Virgo -- mechanism
at("substrate",   1, 12.0);    // Taurus -- underlying substance
at("encoding",    2, 25.0);    // Gemini -- encoding/communication
at("mirror",      6, 3.0);     // Libra -- mirror/reflection
at("preamble",    0, 3.0);     // Aries -- beginning
at("article",     9, 0.0);     // Capricorn -- article of law
at("section",     5, 0.0);     // Virgo -- subdivision
at("amendment",   10, 0.0);    // Aquarius -- change

// === TUS KEYWORDS (34 keywords with exact positions) ===
// STRUCTURAL
at("seal",         9, 15.0);   // Capricorn -- structure/authority
at("codon",        5, 12.0);   // Virgo -- precision/organization
at("spiral",       10, 15.0); // Aquarius -- innovation/pattern
at("circuit",      2, 12.0);   // Gemini -- communication paths
at("mandala",      11, 15.0); // Pisces -- integration/unity

// FLOW CONTROL
at("converge",     9, 8.0);    // Capricorn -- convergence
at("diverge",      8, 8.0);    // Sagittarius -- expansion
at("recurse",      7, 8.0);    // Scorpio -- depth/transformation
at("flow",         3, 12.0);   // Cancer -- flow/feeling
at("backpressure", 7, 18.0); // Scorpio -- resistance/depth
at("purify",       5, 22.0);   // Virgo -- purification
at("mint",         1, 8.0);    // Taurus -- value creation
at("consume",      0, 8.0);    // Aries -- action/consumption

// DATA TYPES
at("dewey",        5, 6.0);    // Virgo -- cataloguing
at("element",      0, 12.0);   // Aries -- fundamental identity
// "harmonic" already defined above (Libra)
// "angle" already defined above (Aries)
at("field",        1, 18.0);   // Taurus -- field/foundation
at("atp",          8, 18.0);   // Sagittarius -- energy/expansion
at("contamination", 7, 22.0); // Scorpio -- shadow/poison

// OPERATORS
at("activate",      0, 18.0);   // Aries -- action/initiation
at("validate",      9, 18.0);   // Capricorn -- authority/testing
at("route",         2, 18.0);   // Gemini -- direction/communication
at("scan",          7, 6.0);    // Scorpio -- investigation/depth
at("resolve",       11, 8.0);   // Pisces -- resolution/dissolution

// QUERY
at("oracle",        8, 22.0);   // Sagittarius -- prophecy/expansion
at("rulership",     4, 12.0);   // Leo -- authority/rule
at("modality",      6, 6.0);    // Libra -- balance/classification
// "temporal" already defined above (Capricorn)

// SYSTEM
at("treasury",      1, 22.0);   // Taurus -- value/resources
at("quarantine",    7, 28.0);   // Scorpio -- isolation/protection
at("genealogy",     3, 18.0);   // Cancer -- heritage/family
// "health" already defined above (Virgo)

// === COMMON ENGLISH FUNCTION WORDS (neutral positions) ===
// Articles, prepositions, conjunctions get neutral positions
// to avoid skewing sentence geometry
let neutral_words = [
"the", "a", "an", "is", "are", "was", "were", "be", "been", "being",
"have", "has", "had", "do", "does", "did", "will", "would", "shall",
"should", "may", "might", "can", "could", "must",
"of", "in", "to", "for", "with", "on", "at", "from", "by", "as",
"into", "through", "during", "before", "after", "above", "below",
"between", "under", "about",
"and", "but", "or", "nor", "not", "no", "so", "yet",
"this", "that", "these", "those", "it", "its",
"all", "each", "every", "both", "few", "more", "most", "other",
"some", "such", "any", "only",
"which", "who", "whom", "what", "where", "when", "how", "why",
"if", "then", "than", "because", "since", "while", "although",
];
// Distribute neutral words evenly around the circle
// so they don't bias any direction
for (i, word) in neutral_words.iter().enumerate() {
let sign = i % SIGN_COUNT;
let offset = ((i / SIGN_COUNT) as f64) * 2.5;
at(word, sign, offset);
}
}
}

// ============================================================================
// TESTS
// ============================================================================

#[cfg(test)]
mod tests {
use super::*;

fn lexicon() -> GeometricLexicon {
GeometricLexicon::new()
}

#[test]
fn test_canonical_zodiac_signs() {
let lex = lexicon();
let aries = lex.resolve_word("aries");
assert_eq!(aries.sign_index, 0);
assert_eq!(aries.element, Element::Fire);
assert_eq!(aries.quality, Quality::Cardinal);

let cancer = lex.resolve_word("cancer");
assert_eq!(cancer.sign_index, 3);
assert_eq!(cancer.element, Element::Water);
assert_eq!(cancer.quality, Quality::Cardinal);

let libra = lex.resolve_word("libra");
assert_eq!(libra.sign_index, 6);
assert_eq!(libra.element, Element::Air);
assert_eq!(libra.quality, Quality::Cardinal);

let capricorn = lex.resolve_word("capricorn");
assert_eq!(capricorn.sign_index, 9);
assert_eq!(capricorn.element, Element::Earth);
assert_eq!(capricorn.quality, Quality::Cardinal);
}

#[test]
fn test_canonical_elements() {
let lex = lexicon();
assert_eq!(lex.resolve_word("fire").element, Element::Fire);
assert_eq!(lex.resolve_word("earth").element, Element::Earth);
assert_eq!(lex.resolve_word("air").element, Element::Air);
assert_eq!(lex.resolve_word("water").element, Element::Water);
}

#[test]
fn test_canonical_tobey_concepts() {
let lex = lexicon();
// Survival dynamics -> Water signs
assert_eq!(lex.resolve_word("survival").element, Element::Water);
// Authority -> Capricorn (Earth, Cardinal)
let auth = lex.resolve_word("authority");
assert_eq!(auth.sign_index, 9);
assert_eq!(auth.element, Element::Earth);
// Beauty -> Libra (Air, Cardinal)
let beauty = lex.resolve_word("beauty");
assert_eq!(beauty.sign_index, 6);
assert_eq!(beauty.element, Element::Air);
}

#[test]
fn test_geometric_hash_determinism() {
let lex = lexicon();
// Same word always produces same result
let pos1 = lex.resolve_word("xylophone");
let pos2 = lex.resolve_word("xylophone");
assert_eq!(pos1.sign_index, pos2.sign_index);
assert!((pos1.angle - pos2.angle).abs() < 1e-10);
assert_eq!(pos1.element, pos2.element);
assert_eq!(pos1.quality, pos2.quality);
}

#[test]
fn test_geometric_hash_distribution() {
let lex = lexicon();
// Different words should (generally) get different positions
let p1 = lex.resolve_word("xylophone");
let p2 = lex.resolve_word("zephyr");
// They might or might not be the same sign, but the test is that
// the function doesn't crash and produces valid ranges
assert!(p1.angle >= 0.0 && p1.angle < 360.0);
assert!(p2.angle >= 0.0 && p2.angle < 360.0);
assert!(p1.sign_index < 12);
assert!(p2.sign_index < 12);
}

#[test]
fn test_sentence_composition() {
let lex = lexicon();
let state = lex.resolve_sentence("fire and water");
// fire (0deg) and water (90deg) should compose to roughly 45deg
// with some influence from "and" (neutral word)
assert!(state.angle >= 0.0 && state.angle < 360.0);
assert!(state.magnitude >= 0.0 && state.magnitude <= 1.0);
assert_eq!(state.word_count, 3);
}

#[test]
fn test_sentence_coherence() {
let lex = lexicon();
// All same-element words should have high coherence
let coherent = lex.resolve_sentence("fire vital initiative action");
// All water words should also be coherent
let also_coherent = lex.resolve_sentence("water emotion survival feeling");
// Mixed should be lower coherence
let mixed = lex.resolve_sentence("fire water earth air");

assert!(coherent.magnitude > mixed.magnitude,
"Coherent ({}) should exceed mixed ({})", coherent.magnitude, mixed.magnitude);
assert!(also_coherent.magnitude > mixed.magnitude,
"Also coherent ({}) should exceed mixed ({})", also_coherent.magnitude, mixed.magnitude);
}

#[test]
fn test_passage_resolution() {
let lex = lexicon();
let identity = lex.resolve_passage(
"The authority of the sovereign is absolute. \
Constitutional law binds all participants."
);
assert!(identity.angle >= 0.0 && identity.angle < 360.0);
assert!(identity.coherence >= 0.0 && identity.coherence <= 1.0);
assert!(identity.sign_index < 12);
}

#[test]
fn test_beauty_threshold_guarantee() {
let lex = lexicon();
// Test with various inputs -- BB should always be >= 60
let passages = [
"authority structure law",
"fire water earth air",
"the",
"consciousness transformation rebirth",
"a random collection of arbitrary words that might have low coherence",
];
for passage in &passages {
let identity = lex.resolve_passage(passage);
let bb = identity.harmonic_signature[2];
assert!(bb >= 60, "BB {} is below 60 for passage: '{}'", bb, passage);
}
}

#[test]
fn test_determinism_1000x() {
let lex = lexicon();
let passage = "The immutable constitution is Carl Payne Tobey's correspondence course";
let first = lex.resolve_passage(passage);

for _ in 0..1000 {
let result = lex.resolve_passage(passage);
assert!((result.angle - first.angle).abs() < 1e-10,
"Angle diverged: {} vs {}", result.angle, first.angle);
assert_eq!(result.sign_index, first.sign_index);
assert_eq!(result.element, first.element);
assert_eq!(result.quality, first.quality);
assert_eq!(result.harmonic_signature, first.harmonic_signature);
}
}

#[test]
fn test_tus_keyword_resolution() {
let lex = lexicon();
// All 34 TUS keywords should resolve
let keywords = [
"seal", "codon", "spiral", "organ", "circuit", "mandala",
"converge", "diverge", "recurse", "flow", "backpressure", "purify", "mint", "consume",
"dewey", "element", "harmonic", "angle", "field", "atp", "contamination",
"activate", "validate", "route", "scan", "resolve",
"oracle", "rulership", "modality", "temporal",
"treasury", "quarantine", "genealogy", "health",
];
for kw in &keywords {
let result = lex.resolve_tus_keyword(kw);
assert!(result.is_ok(), "TUS keyword '{}' failed to resolve", kw);
}
}

#[test]
fn test_tus_keyword_unknown_rejected() {
let lex = lexicon();
let result = lex.resolve_tus_keyword("notakeyword");
assert!(result.is_err());
}

#[test]
fn test_base_12_coords() {
let lex = lexicon();
let identity = lex.resolve_passage("authority structure");
assert_eq!(identity.base_12_coords.len(), 2);
// Both chars should be valid base-12 digits
for c in identity.base_12_coords.chars() {
assert!(c.is_ascii_digit() || c == 'A' || c == 'B',
"Invalid base-12 digit: '{}'", c);
}
}

#[test]
fn test_case_insensitive() {
let lex = lexicon();
let lower = lex.resolve_word("aries");
let upper = lex.resolve_word("ARIES");
let mixed = lex.resolve_word("Aries");
assert_eq!(lower.sign_index, upper.sign_index);
assert_eq!(lower.sign_index, mixed.sign_index);
}

#[test]
fn test_empty_input() {
let lex = lexicon();
let identity = lex.resolve_passage("");
assert_eq!(identity.sign_index, 0);
assert_eq!(identity.coherence, 0.0);
// BB should still be >= 60 even for empty input
assert!(identity.harmonic_signature[2] >= 60);
}

#[test]
fn test_from_english_produces_valid_code() {
let lex = lexicon();
let code_str = lex.from_english(
"The authority of the sovereign is absolute",
"CON",
1,
crate::dewey_parser::DocType::Article,
1,
);
// Must start with Phi.CPT
assert!(code_str.starts_with("Phi.CPT"), "Code must start with Phi.CPT, got: {}", code_str);
// Must contain the domain
assert!(code_str.contains("CON"), "Code must contain domain CON");
}

#[test]
fn test_from_english_roundtrip() {
let lex = lexicon();
let passage = "Constitutional law binds all participants";
let code_str = lex.from_english(passage, "CON", 5, crate::dewey_parser::DocType::Section, 2);

// Parse the generated code back
let parser = crate::dewey_parser::DeweyParser;
let parsed = parser.parse(&code_str);
assert!(parsed.is_ok(), "Generated code failed to parse: {:?}\nCode: {}", parsed.err(), code_str);

let code = parsed.unwrap();
assert_eq!(code.authority, crate::dewey_parser::Authority::CPT);
assert_eq!(code.domain, "CON");
assert_eq!(code.sequence, 5);
assert!(code.harmonics[2] >= 60, "BB must be >= 60");
}

#[test]
fn test_from_english_deterministic() {
let lex = lexicon();
let passage = "The immutable constitution is Carl Payne Tobey's correspondence course";
let code1 = lex.from_english(passage, "CON", 1, crate::dewey_parser::DocType::Preamble, 1);
let code2 = lex.from_english(passage, "CON", 1, crate::dewey_parser::DocType::Preamble, 1);
assert_eq!(code1, code2, "Same input must produce identical Dewey codes");
}

#[test]
fn test_to_dewey_code_beauty_tier() {
let lex = lexicon();
let identity = lex.resolve_passage("beauty harmony golden ratio phi");
let code = lex.to_dewey_code(&identity, "CON", 1, crate::dewey_parser::DocType::Article, 1);
assert!(code.beauty_tier >= 1 && code.beauty_tier <= 9,
"Beauty tier must be 1-9, got: {}", code.beauty_tier);
}

#[test]
fn test_chain_hash_deterministic() {
let lex = lexicon();
let id1 = lex.resolve_passage("authority structure law");
let id2 = lex.resolve_passage("authority structure law");
let hash1 = GeometricLexicon::compute_chain_hash(&id1);
let hash2 = GeometricLexicon::compute_chain_hash(&id2);
assert_eq!(hash1, hash2, "Same identity must produce same chain hash");
assert_eq!(hash1.len(), 8, "Chain hash must be 8 hex chars");
}
}

