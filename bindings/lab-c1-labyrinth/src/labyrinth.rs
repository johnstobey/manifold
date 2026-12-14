// Phi.CPT.K00.12.F.01.R.C.G.E.H.H.85.92.78.95.12.00.01.LABYRINTH.ENGINE.C.01.02.03.H.4.12.DS.8.0.0
// LABYRINTH -- The Recursive Reiteration Engine
//
// This is Tobey's programming language made executable.
// The Labyrinth is the processor. The Minotaur is the paradox.
// Ariadne's thread is the iteration history. The wings are the output.
//
// Architecture:
//     - 12 positions on Z/12Z (the zodiacal ring)
//     - 7 aspect operations (the opcodes)
//     - 4 elements x 3 qualities (the type system)
//     - Cipher addressing in Z/144Z
//     - Recursive iteration to convergence (the execution loop)
//     - Pythagorean precision levels (the altitude bands)
//
// Source: Carl Payne Tobey's correspondence course (1938-1962)
// Extracted from: TOBEY_CIPHER_STRUCTURES.md, TOBEY_ALL_LESSONS.txt
// Guided by: Giza geometric correspondence analysis

use crate::avx512_harmonic_engine::HarmonicEngine;
use crate::dewey_parser::{Element, Quality};
use serde::{Deserialize, Serialize};
use std::f64::consts::PI;

// ============================================================================
// CONSTANTS -- From Tobey's source material
// ============================================================================

/// The 12-fold ring
pub const ZODIAC_COUNT: usize = 12;

/// Cipher space: 12 x 12 = 144
pub const CIPHER_SPACE: usize = 144;

/// Maximum iterations before forced convergence (safety bound)
pub const MAX_ITERATIONS: usize = 144;

/// Recursion depth limit (12 x 12) -- consistent with base-12 arithmetic
pub const MAX_RECURSION_DEPTH: usize = 144;

/// Convergence threshold: pattern repeats within this tolerance
pub const CONVERGENCE_EPSILON: f64 = 1e-10;

// ============================================================================
// THE 7 ASPECT OPERATIONS (OPCODES)
// ============================================================================

/// The 7 angular operations on Z/12Z.
/// These are Tobey's instruction set, extracted from his correspondence course.
///
/// From Tobey: "The conjunction or zero aspect becomes a Leo or First House aspect."
/// From Tobey: "The 0, 60, 120 and 180-degree aspects involve only FIRE and AIR
///               principles" = FUTURE
/// From Tobey: "The 30, 90, 150-degree aspects" = PAST
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum AspectOp {
/// 0deg -- CONJUNCTION -- Identity/Bind (Leo/Fire/1st House) -- FUTURE
Conjunction,
/// 30deg -- SEMI-SEXTILE -- Adjacency/Low-energy neighbor (Cancer+Virgo/2nd+12th) -- PAST
SemiSextile,
/// 60deg -- SEXTILE -- Conditional gate/Opportunity (Gemini+Libra/3rd+11th) -- FUTURE
Sextile,
/// 90deg -- SQUARE -- Tension/Generate ATP (Taurus+Scorpio/4th+10th) -- PAST
Square,
/// 120deg -- TRINE -- Flow/Harmony/Proceed (Aries+Sagittarius/5th+9th) -- FUTURE
Trine,
/// 150deg -- QUINCUNX -- Health/Death/Adjust-or-terminate (Pisces+Capricorn/6th+8th) -- PAST
Quincunx,
/// 180deg -- OPPOSITION -- Fork/Branch/Resolve polarity (Aquarius/7th) -- FUTURE
Opposition,
}

impl AspectOp {
/// The angular displacement in degrees
pub fn degrees(&self) -> f64 {
match self {
AspectOp::Conjunction    => 0.0,
AspectOp::SemiSextile    => 30.0,
AspectOp::Sextile        => 60.0,
AspectOp::Square         => 90.0,
AspectOp::Trine          => 120.0,
AspectOp::Quincunx       => 150.0,
AspectOp::Opposition     => 180.0,
}
}

/// The angular displacement in radians
pub fn radians(&self) -> f64 {
self.degrees() * PI / 180.0
}

/// Temporal classification: FUTURE (Fire+Air) or PAST (Earth+Water)
pub fn temporal(&self) -> Temporal {
match self {
AspectOp::Conjunction    => Temporal::Future,    // Fire
AspectOp::SemiSextile    => Temporal::Past,      // Earth+Water
AspectOp::Sextile        => Temporal::Future,    // Air
AspectOp::Square         => Temporal::Past,      // Earth+Water
AspectOp::Trine          => Temporal::Future,    // Fire
AspectOp::Quincunx       => Temporal::Past,      // Earth+Water
AspectOp::Opposition     => Temporal::Future,    // Air
}
}

/// ATP yield or cost for this operation.
/// PAST operations (tension) generate ATP.
/// FUTURE operations (flow) consume ATP.
pub fn atp_delta(&self) -> f64 {
match self {
AspectOp::Conjunction    => 0.0,     // Identity -- no energy change
AspectOp::SemiSextile    => 1.0,     // Low tension -- small generation
AspectOp::Sextile        => -1.0,    // Gate passage -- small cost
AspectOp::Square         => 7.0,     // High tension -- major generation
AspectOp::Trine          => -3.0,    // Harmony -- moderate flow cost
AspectOp::Quincunx       => 5.0,     // Health check -- significant generation
AspectOp::Opposition     => -5.0,    // Fork -- significant cost
}
}

/// House-sign correlations (Tobey's system, NOT modern standard).
/// From the lessons: "the houses run in one direction, while the signs
/// of the zodiac run in the opposite direction"
///
/// Returns (house_number, primary_sign_index, optional_secondary_sign_index)
pub fn house_sign_mapping(&self) -> (usize, usize, Option<usize>) {
match self {
// 0deg -> 1st House -> Leo (sign 4)
AspectOp::Conjunction    => (1, 4, None),
// 30deg -> 2nd/12th House -> Cancer(3) + Virgo(5)
AspectOp::SemiSextile    => (2, 3, Some(5)),
// 60deg -> 3rd/11th House -> Gemini(2) + Libra(6)
AspectOp::Sextile        => (3, 2, Some(6)),
// 90deg -> 4th/10th House -> Taurus(1) + Scorpio(7)
AspectOp::Square         => (4, 1, Some(7)),
// 120deg -> 5th/9th House -> Aries(0) + Sagittarius(8)
AspectOp::Trine          => (5, 0, Some(8)),
// 150deg -> 6th/8th House -> Pisces(11) + Capricorn(9)
AspectOp::Quincunx       => (6, 11, Some(9)),
// 180deg -> 7th House -> Aquarius(10)
AspectOp::Opposition     => (7, 10, None),
}
}

/// All 7 aspect operations in order
pub fn all() -> [AspectOp; 7] {
[
AspectOp::Conjunction,
AspectOp::SemiSextile,
AspectOp::Sextile,
AspectOp::Square,
AspectOp::Trine,
AspectOp::Quincunx,
AspectOp::Opposition,
]
}

/// Determine the aspect between two positions on Z/12Z
pub fn from_positions(pos_a: usize, pos_b: usize) -> Self {
let diff = ((pos_b as isize - pos_a as isize).rem_euclid(12)) as usize;
// Map sign distance to aspect (each sign = 30deg)
match diff {
0 => AspectOp::Conjunction,
1 | 11 => AspectOp::SemiSextile,
2 | 10 => AspectOp::Sextile,
3 | 9 => AspectOp::Square,
4 | 8 => AspectOp::Trine,
5 | 7 => AspectOp::Quincunx,
6 => AspectOp::Opposition,
_ => unreachable!("mod 12 always produces 0-11"),
}
}
}

// ============================================================================
// TEMPORAL CLASSIFICATION
// ============================================================================

/// Temporal direction of an operation.
/// From Tobey: Fire+Air = Future, Earth+Water = Past
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum Temporal {
/// FUTURE: generative, forward-moving (Fire + Air aspects)
/// 0deg, 60deg, 120deg, 180deg
Future,
/// PAST: resistive, energy-storing (Earth + Water aspects)
/// 30deg, 90deg, 150deg
Past,
}

// ============================================================================
// POSITION ON THE RING
// ============================================================================

/// A position on the 12-fold zodiacal ring.
/// This is the fundamental data type -- everything in the Labyrinth is a position.
#[derive(Debug, Clone, Copy, Serialize, Deserialize)]
pub struct Position {
/// Index on Z/12Z (0=Aries, 1=Taurus, ... 11=Pisces)
pub sign_index: usize,
/// Sub-degree angle within the sign (0.0-30.0)
pub sub_degree: f64,
/// Element classification (derived from sign_index)
pub element: Element,
/// Quality classification (derived from sign_index)
pub quality: Quality,
}

impl Position {
/// Create a position from a sign index (places at 0deg within that sign)
pub fn from_sign(sign_index: usize) -> Self {
let idx = sign_index % ZODIAC_COUNT;
Position {
sign_index: idx,
sub_degree: 0.0,
element: element_of(idx),
quality: quality_of(idx),
}
}

/// Create a position from an absolute degree (0.0-360.0)
pub fn from_degrees(degrees: f64) -> Self {
let normalized = degrees.rem_euclid(360.0);
let sign_index = (normalized / 30.0).floor() as usize % ZODIAC_COUNT;
let sub_degree = normalized - (sign_index as f64 * 30.0);
Position {
sign_index,
sub_degree,
element: element_of(sign_index),
quality: quality_of(sign_index),
}
}

/// Absolute degree on the 360deg ring
pub fn absolute_degrees(&self) -> f64 {
(self.sign_index as f64 * 30.0) + self.sub_degree
}

/// Absolute angle in radians
pub fn radians(&self) -> f64 {
self.absolute_degrees() * PI / 180.0
}

/// Cipher address in Z/144Z
/// Formula: (Absolute_Degrees x House_Number) mod 144
/// House_Number derived from sign_index using Tobey's correlations
pub fn cipher_address(&self, house_number: usize) -> usize {
let abs_deg = self.absolute_degrees() as usize;
(abs_deg * house_number) % CIPHER_SPACE
}

/// Apply an aspect operation: move this position by the aspect's angular displacement
pub fn apply_aspect(&self, aspect: AspectOp) -> Position {
let new_degrees = self.absolute_degrees() + aspect.degrees();
Position::from_degrees(new_degrees)
}

/// Check if this position is at the same sign as another (conjunction at sign level)
pub fn same_sign(&self, other: &Position) -> bool {
self.sign_index == other.sign_index
}

/// Compute the aspect relationship to another position
pub fn aspect_to(&self, other: &Position) -> AspectOp {
AspectOp::from_positions(self.sign_index, other.sign_index)
}
}

impl PartialEq for Position {
fn eq(&self, other: &Self) -> bool {
self.sign_index == other.sign_index
&& (self.sub_degree - other.sub_degree).abs() < CONVERGENCE_EPSILON
}
}

// ============================================================================
// DOMINATION RULE -- Positional Typing (Memory Model)
// ============================================================================

/// A value placed on the ring. The Domination Rule states:
/// "THAT REPRESENTED BY THE PLANET IS DOMINATED BY THAT REPRESENTED
///    BY THE ZODIACAL SIGN THAT IT OCCUPIES."
///
/// In computational terms: data is typed by its location.
/// Where you store something determines what it becomes.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DominatedValue {
/// The raw value (the "planet")
pub value: f64,
/// The position on the ring (the "sign" that dominates it)
pub position: Position,
/// The dominated type: element of the position
pub dominated_element: Element,
/// The dominated quality: quality of the position
pub dominated_quality: Quality,
}

impl DominatedValue {
/// Place a value at a position. It takes on the position's type.
pub fn place(value: f64, position: Position) -> Self {
DominatedValue {
value,
dominated_element: position.element,
dominated_quality: position.quality,
position,
}
}

/// Move this value to a new position. It takes on the new position's type.
pub fn move_to(&self, new_position: Position) -> Self {
DominatedValue::place(self.value, new_position)
}
}

// ============================================================================
// PYTHAGOREAN PRECISION LEVELS
// ============================================================================

/// Precision levels for the recursive reiteration.
/// Each level corresponds to a Pythagorean right triangle.
/// Coarser levels converge faster. Finer levels resolve more detail.
///
/// From TOBEY_CIPHER_STRUCTURES.md:
///       3-4-5, 5-12-13, 7-24-25, 9-40-41
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum PrecisionLevel {
/// 3-4-5 triangle -- Element level (Fire/Earth/Air/Water)
/// Coarsest: resolves to one of 4 elements
Element,
/// 5-12-13 triangle -- Sign level (12 signs)
/// Resolves to one of 12 zodiacal positions
Sign,
/// 7-24-25 triangle -- Degree level (360 degrees)
/// Resolves to integer degree precision
Degree,
/// 9-40-41 triangle -- Sub-degree level (minutes of arc)
/// Finest: resolves to fractional degree precision
SubDegree,
}

impl PrecisionLevel {
/// The Pythagorean triple for this level: (a, b, c) where a^2 + b^2 = c^2
pub fn triple(&self) -> (usize, usize, usize) {
match self {
PrecisionLevel::Element     => (3, 4, 5),
PrecisionLevel::Sign        => (5, 12, 13),
PrecisionLevel::Degree      => (7, 24, 25),
PrecisionLevel::SubDegree => (9, 40, 41),
}
}

/// Convergence tolerance for this precision level
pub fn tolerance(&self) -> f64 {
match self {
PrecisionLevel::Element     => 90.0,    // ±90deg (one quadrant)
PrecisionLevel::Sign        => 30.0,    // ±30deg (one sign)
PrecisionLevel::Degree      => 1.0,     // ±1deg (one degree)
PrecisionLevel::SubDegree => 0.0167, // ±1 arcminute
}
}

/// Resolution granularity (number of distinct positions at this level)
pub fn resolution(&self) -> usize {
match self {
PrecisionLevel::Element     => 4,      // 4 elements
PrecisionLevel::Sign        => 12,     // 12 signs
PrecisionLevel::Degree      => 360,    // 360 degrees
PrecisionLevel::SubDegree => 21600, // 360 x 60 arcminutes
}
}
}

// ============================================================================
// ITERATION STATE -- Ariadne's Thread
// ============================================================================

/// A single step in the iteration history.
/// This is one segment of Ariadne's thread through the Labyrinth.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct IterationStep {
/// Step number (0-based)
pub step: usize,
/// Position at this step
pub position: Position,
/// Aspect operation applied to reach the next step
pub aspect_applied: AspectOp,
/// Temporal classification of this step
pub temporal: Temporal,
/// ATP delta at this step
pub atp_delta: f64,
/// Cipher address at this step
pub cipher_address: usize,
/// Harmonic value from the AVX-512 engine at this position
pub harmonic_value: f64,
}

/// The result of a completed reiteration cycle
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ReiterationResult {
/// Did the iteration converge?
pub converged: bool,
/// Number of iterations taken
pub iterations: usize,
/// Final position (the "exit from the Labyrinth")
pub final_position: Position,
/// Total ATP generated (net: generation minus consumption)
pub net_atp: f64,
/// The full thread (iteration history)
pub thread: Vec<IterationStep>,
/// Final cipher address in Z/144Z
pub cipher_address: usize,
/// Precision level at which convergence was achieved
pub precision: PrecisionLevel,
/// Convergence pattern (if detected): the repeating cycle of sign indices
pub convergence_pattern: Vec<usize>,
}

// ============================================================================
// THE LABYRINTH -- Recursive Reiteration Engine
// ============================================================================

/// The Labyrinth: Tobey's recursive reiteration formula as a computation engine.
///
/// The Recursive Reiteration Formula (from TOBEY_CIPHER_STRUCTURES.md):
///       Stage 1: Map input to zodiacal position (mod 12)
///       Stage 2: Apply angular transformation (aspect relationship)
///       Stage 3: Resolve to element (FIRE/EARTH/AIR/WATER)
///       Stage 4: Apply quality (CARDINAL/FIXED/MUTABLE)
///       Stage 5: Calculate Pythagorean relationship
///       Stage 6: Iterate until convergence or pattern emerges
///
/// Convergence criterion: Pattern repeats or reduces to stable triangle
pub struct Labyrinth {
/// The harmonic engine (48 algorithms on 12 signs x 4 layers)
harmonic_engine: HarmonicEngine,
/// Default precision level
precision: PrecisionLevel,
}

impl Labyrinth {
pub fn new(harmonic_engine: HarmonicEngine) -> Self {
Labyrinth {
harmonic_engine,
precision: PrecisionLevel::Sign,
}
}

pub fn with_precision(mut self, precision: PrecisionLevel) -> Self {
self.precision = precision;
self
}

/// Execute the Recursive Reiteration Formula.
///
/// This is the core computation: enter a position, apply an aspect sequence,
/// and iterate until convergence.
///
/// The Labyrinth:
///       - Enters at `start` position
///       - Applies `aspects` in sequence (the program)
///       - After exhausting the sequence, derives the next aspect from the
///         relationship between current position and start position
///       - Iterates until the pattern converges or MAX_ITERATIONS is reached
///       - Returns the thread (full history) and the final position
pub fn reiterate(
&self,
start: Position,
aspects: &[AspectOp],
) -> ReiterationResult {
let mut thread: Vec<IterationStep> = Vec::new();
let mut current = start;
let mut net_atp: f64 = 0.0;
let mut position_history: Vec<usize> = Vec::new();

let mut iteration = 0;

loop {
if iteration >= MAX_RECURSION_DEPTH {
break;
}

// Record current position in history (for convergence detection)
position_history.push(current.sign_index);

// Determine which aspect to apply
let aspect = if iteration < aspects.len() {
// Phase 1: Apply the explicit program
aspects[iteration]
} else {
// Phase 2: Derive aspect from relationship to start
current.aspect_to(&start)
};

// Stage 1-2: Position is already on Z/12Z; apply angular transformation
let next = current.apply_aspect(aspect);

// Stage 3-4: Element and quality are intrinsic to the position
// (already computed by Position::from_degrees)

// Stage 5: Calculate Pythagorean relationship
let harmonic_value = self.compute_harmonic_at(&current);

// Compute cipher address
let (house_number, _, _) = aspect.house_sign_mapping();
let cipher_addr = current.cipher_address(house_number);

// Record this step
let atp_delta = aspect.atp_delta();
net_atp += atp_delta;

thread.push(IterationStep {
step: iteration,
position: current,
aspect_applied: aspect,
temporal: aspect.temporal(),
atp_delta,
cipher_address: cipher_addr,
harmonic_value,
});

// Stage 6: Check convergence
if let Some(pattern) = self.detect_convergence(&position_history) {
return ReiterationResult {
converged: true,
iterations: iteration + 1,
final_position: next,
net_atp,
thread,
cipher_address: cipher_addr,
precision: self.precision,
convergence_pattern: pattern,
};
}

current = next;
iteration += 1;
}

// Did not converge within MAX_ITERATIONS
let final_cipher = if let Some(last) = thread.last() {
last.cipher_address
} else {
0
};

ReiterationResult {
converged: false,
iterations: iteration,
final_position: current,
net_atp,
thread,
cipher_address: final_cipher,
precision: self.precision,
convergence_pattern: Vec::new(),
}
}

/// Execute a single aspect operation (non-iterative).
/// Useful for one-shot computations.
pub fn apply_single(
&self,
position: Position,
aspect: AspectOp,
) -> (Position, f64, usize) {
let result = position.apply_aspect(aspect);
let harmonic = self.compute_harmonic_at(&position);
let (house, _, _) = aspect.house_sign_mapping();
let cipher = position.cipher_address(house);
(result, harmonic, cipher)
}

/// Place a value on the ring (Domination Rule).
/// The value takes on the type (element, quality) of the position.
pub fn dominate(&self, value: f64, position: Position) -> DominatedValue {
DominatedValue::place(value, position)
}

/// Compute the harmonic value at a position using the AVX-512 engine.
/// This bridges the Labyrinth to the existing 48-algorithm engine.
fn compute_harmonic_at(&self, position: &Position) -> f64 {
let theta = position.radians();
// Use the algorithm corresponding to this sign and the base layer
let algorithm_index = position.sign_index;
self.harmonic_engine.compute_harmonic(theta, algorithm_index)
}

/// Detect convergence: look for repeating patterns in position history.
///
/// A pattern converges when:
///       1. The same sign appears twice (fixed point), or
///       2. A cycle of signs repeats (periodic orbit), or
///       3. A stable triangle forms (3 positions repeating)
fn detect_convergence(&self, history: &[usize]) -> Option<Vec<usize>> {
let len = history.len();
if len < 2 {
return None;
}

// Check for fixed point (last two positions are the same sign)
if history[len - 1] == history[len - 2] {
return Some(vec![history[len - 1]]);
}

// Check for cycles of length 2, 3, 4
for cycle_len in 2..=12 {
if len >= cycle_len * 2 {
let recent = &history[len - cycle_len..];
let previous = &history[len - 2 * cycle_len..len - cycle_len];
if recent == previous {
return Some(recent.to_vec());
}
}
}

// Check for stable triangle (Pythagorean convergence)
if len >= 6 {
let last3 = &history[len - 3..];
let prev3 = &history[len - 6..len - 3];
if last3 == prev3 {
return Some(last3.to_vec());
}
}

None
}

/// Compute all 7 aspect relationships from a given position.
/// Returns a map of aspect -> resulting position.
pub fn compute_aspect_ring(&self, position: Position) -> Vec<(AspectOp, Position, f64)> {
AspectOp::all()
.iter()
.map(|&aspect| {
let result = position.apply_aspect(aspect);
let harmonic = self.compute_harmonic_at(&result);
(aspect, result, harmonic)
})
.collect()
}

/// Resolve a degree value through the full reiteration at a given precision.
/// This is the high-level entry point: "compute this angle."
pub fn resolve(
&self,
degrees: f64,
precision: PrecisionLevel,
) -> ReiterationResult {
let start = Position::from_degrees(degrees);

// Build the aspect sequence from the Pythagorean triple
let (a, b, _c) = precision.triple();
let aspects: Vec<AspectOp> = (0..a + b)
.map(|i| {
// Alternate between the 'a' and 'b' sides of the triangle
if i < a {
// 'a' side: use the aspect corresponding to 'a' signs away
AspectOp::from_positions(0, a % 7)
} else {
// 'b' side: use the aspect corresponding to 'b' signs away
AspectOp::from_positions(0, b % 7)
}
})
.collect();

let mut labyrinth = Labyrinth::new(HarmonicEngine::new())
.with_precision(precision);
labyrinth.precision = precision;
labyrinth.reiterate(start, &aspects)
}
}

// ============================================================================
// HELPER FUNCTIONS -- Element and Quality from sign index
// ============================================================================

/// Element from sign index (Fire-Earth-Air-Water cycle)
/// Aries(0)=Fire, Taurus(1)=Earth, Gemini(2)=Air, Cancer(3)=Water, ...
pub fn element_of(sign_index: usize) -> Element {
match sign_index % 4 {
0 => Element::Fire,
1 => Element::Earth,
2 => Element::Air,
3 => Element::Water,
_ => unreachable!(),
}
}

/// Quality from sign index (Cardinal-Fixed-Mutable cycle)
/// Aries(0)=Cardinal, Taurus(1)=Fixed, Gemini(2)=Mutable, ...
pub fn quality_of(sign_index: usize) -> Quality {
match sign_index % 3 {
0 => Quality::Cardinal,
1 => Quality::Fixed,
2 => Quality::Mutable,
_ => unreachable!(),
}
}

/// Pretty-print sign name from index
pub fn sign_name(index: usize) -> &'static str {
match index % 12 {
0 => "Aries",
1 => "Taurus",
2 => "Gemini",
3 => "Cancer",
4 => "Leo",
5 => "Virgo",
6 => "Libra",
7 => "Scorpio",
8 => "Sagittarius",
9 => "Capricorn",
10 => "Aquarius",
11 => "Pisces",
_ => unreachable!(),
}
}

// ============================================================================
// DISPLAY -- Human-readable output for the Labyrinth
// ============================================================================

impl std::fmt::Display for Position {
fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
write!(
f,
"{} {:.2}deg ({:?}/{:?})",
sign_name(self.sign_index),
self.absolute_degrees(),
self.element,
self.quality,
)
}
}

impl std::fmt::Display for ReiterationResult {
fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
writeln!(f, "LABYRINTH REITERATION RESULT")?;
writeln!(f, "===========================")?;
writeln!(f, "Converged: {}", self.converged)?;
writeln!(f, "Iterations: {}", self.iterations)?;
writeln!(f, "Final Position: {}", self.final_position)?;
writeln!(f, "Net ATP: {:.2}", self.net_atp)?;
writeln!(f, "Cipher Address: {} (mod {})", self.cipher_address, CIPHER_SPACE)?;
writeln!(f, "Precision: {:?}", self.precision)?;

if !self.convergence_pattern.is_empty() {
let names: Vec<&str> = self.convergence_pattern.iter()
.map(|&idx| sign_name(idx))
.collect();
writeln!(f, "Convergence Pattern: {}", names.join(" -> "))?;
}

writeln!(f, "\nThread (Ariadne's trace):")?;
for step in &self.thread {
writeln!(
f,
"    [{:3}] {} --{:?}--> cipher:{:3}   ATP:{:+.1}   H:{:.4}   [{}]",
step.step,
sign_name(step.position.sign_index),
step.aspect_applied,
step.cipher_address,
step.atp_delta,
step.harmonic_value,
match step.temporal {
Temporal::Future => "FUTURE",
Temporal::Past => "PAST",
},
)?;
}

Ok(())
}
}

// ============================================================================
// TESTS
// ============================================================================

#[cfg(test)]
mod tests {
use super::*;

#[test]
fn test_position_from_sign() {
let pos = Position::from_sign(0); // Aries
assert_eq!(pos.sign_index, 0);
assert_eq!(pos.element, Element::Fire);
assert_eq!(pos.quality, Quality::Cardinal);
assert_eq!(pos.absolute_degrees(), 0.0);
}

#[test]
fn test_position_from_degrees() {
let pos = Position::from_degrees(90.0); // Cancer
assert_eq!(pos.sign_index, 3);
assert_eq!(pos.element, Element::Water);
assert_eq!(pos.quality, Quality::Cardinal);
}

#[test]
fn test_position_wrapping() {
let pos = Position::from_degrees(370.0); // 370deg = 10deg Aries
assert_eq!(pos.sign_index, 0);
assert!((pos.sub_degree - 10.0).abs() < 1e-10);
}

#[test]
fn test_aspect_from_positions() {
assert_eq!(AspectOp::from_positions(0, 0), AspectOp::Conjunction);
assert_eq!(AspectOp::from_positions(0, 1), AspectOp::SemiSextile);
assert_eq!(AspectOp::from_positions(0, 2), AspectOp::Sextile);
assert_eq!(AspectOp::from_positions(0, 3), AspectOp::Square);
assert_eq!(AspectOp::from_positions(0, 4), AspectOp::Trine);
assert_eq!(AspectOp::from_positions(0, 5), AspectOp::Quincunx);
assert_eq!(AspectOp::from_positions(0, 6), AspectOp::Opposition);
}

#[test]
fn test_aspect_symmetry() {
// Semi-sextile: 1 sign apart = 11 signs apart (other direction)
assert_eq!(AspectOp::from_positions(0, 11), AspectOp::SemiSextile);
// Square: 3 = 9
assert_eq!(AspectOp::from_positions(0, 9), AspectOp::Square);
// Trine: 4 = 8
assert_eq!(AspectOp::from_positions(0, 8), AspectOp::Trine);
}

#[test]
fn test_apply_aspect() {
let aries = Position::from_sign(0);
let result = aries.apply_aspect(AspectOp::Square);
assert_eq!(result.sign_index, 3); // Cancer (0deg + 90deg = 90deg)
}

#[test]
fn test_temporal_classification() {
assert_eq!(AspectOp::Conjunction.temporal(), Temporal::Future);
assert_eq!(AspectOp::SemiSextile.temporal(), Temporal::Past);
assert_eq!(AspectOp::Sextile.temporal(), Temporal::Future);
assert_eq!(AspectOp::Square.temporal(), Temporal::Past);
assert_eq!(AspectOp::Trine.temporal(), Temporal::Future);
assert_eq!(AspectOp::Quincunx.temporal(), Temporal::Past);
assert_eq!(AspectOp::Opposition.temporal(), Temporal::Future);
}

#[test]
fn test_cipher_address() {
// Aries (0deg) at house 1: (0 x 1) mod 144 = 0
let pos = Position::from_sign(0);
assert_eq!(pos.cipher_address(1), 0);

// Leo (120deg) at house 5: (120 x 5) mod 144 = 600 mod 144 = 24
let pos = Position::from_sign(4);
assert_eq!(pos.cipher_address(5), 24);
}

#[test]
fn test_domination_rule() {
let value = 42.0;
let scorpio = Position::from_sign(7); // Scorpio: Water, Fixed
let dominated = DominatedValue::place(value, scorpio);

assert_eq!(dominated.value, 42.0);
assert_eq!(dominated.dominated_element, Element::Water);
assert_eq!(dominated.dominated_quality, Quality::Fixed);

// Move to Aries
let aries = Position::from_sign(0);
let moved = dominated.move_to(aries);
assert_eq!(moved.value, 42.0); // Same value
assert_eq!(moved.dominated_element, Element::Fire); // New type!
assert_eq!(moved.dominated_quality, Quality::Cardinal);
}

#[test]
fn test_precision_levels() {
assert_eq!(PrecisionLevel::Element.triple(), (3, 4, 5));
assert_eq!(PrecisionLevel::Sign.triple(), (5, 12, 13));
assert_eq!(PrecisionLevel::Degree.triple(), (7, 24, 25));
assert_eq!(PrecisionLevel::SubDegree.triple(), (9, 40, 41));

// Verify they're actual Pythagorean triples
for level in [PrecisionLevel::Element, PrecisionLevel::Sign,
PrecisionLevel::Degree, PrecisionLevel::SubDegree] {
let (a, b, c) = level.triple();
assert_eq!(a * a + b * b, c * c);
}
}

#[test]
fn test_reiteration_convergence() {
let engine = HarmonicEngine::new();
let labyrinth = Labyrinth::new(engine);

// Start at Aries, apply Conjunction repeatedly -> should converge immediately
let start = Position::from_sign(0);
let aspects = vec![AspectOp::Conjunction, AspectOp::Conjunction];
let result = labyrinth.reiterate(start, &aspects);

assert!(result.converged);
assert!(result.iterations <= 5);
}

#[test]
fn test_reiteration_square_tension() {
let engine = HarmonicEngine::new();
let labyrinth = Labyrinth::new(engine);

// Start at Aries, apply Square repeatedly: 0->3->6->9->0->3->... (cycle of 4)
let start = Position::from_sign(0);
let aspects = vec![
AspectOp::Square, AspectOp::Square, AspectOp::Square, AspectOp::Square,
AspectOp::Square, AspectOp::Square, AspectOp::Square, AspectOp::Square,
];
let result = labyrinth.reiterate(start, &aspects);

assert!(result.converged);
// Net ATP should be positive (squares generate ATP)
assert!(result.net_atp > 0.0);
}

#[test]
fn test_reiteration_opposition_fork() {
let engine = HarmonicEngine::new();
let labyrinth = Labyrinth::new(engine);

// Start at Aries, apply Opposition repeatedly: 0->6->0->6->... (cycle of 2)
let start = Position::from_sign(0);
let aspects = vec![
AspectOp::Opposition, AspectOp::Opposition,
AspectOp::Opposition, AspectOp::Opposition,
];
let result = labyrinth.reiterate(start, &aspects);

assert!(result.converged);
assert_eq!(result.convergence_pattern.len(), 2);
}

#[test]
fn test_aspect_ring() {
let engine = HarmonicEngine::new();
let labyrinth = Labyrinth::new(engine);

let aries = Position::from_sign(0);
let ring = labyrinth.compute_aspect_ring(aries);

assert_eq!(ring.len(), 7);

// Conjunction stays at Aries
assert_eq!(ring[0].1.sign_index, 0);
// Square goes to Cancer
assert_eq!(ring[3].1.sign_index, 3);
// Opposition goes to Libra
assert_eq!(ring[6].1.sign_index, 6);
}

#[test]
fn test_all_seven_aspects() {
for aspect in AspectOp::all() {
assert!(aspect.degrees() >= 0.0 && aspect.degrees() <= 180.0);
assert!(matches!(aspect.temporal(), Temporal::Future | Temporal::Past));
}
}

#[test]
fn test_element_quality_derivation() {
// Fire signs: 0, 4, 8 (Aries, Leo, Sagittarius)
assert_eq!(element_of(0), Element::Fire);
assert_eq!(element_of(4), Element::Fire);
assert_eq!(element_of(8), Element::Fire);

// Earth signs: 1, 5, 9 (Taurus, Virgo, Capricorn)
assert_eq!(element_of(1), Element::Earth);
assert_eq!(element_of(5), Element::Earth);
assert_eq!(element_of(9), Element::Earth);

// Cardinal: 0, 3, 6, 9
assert_eq!(quality_of(0), Quality::Cardinal);
assert_eq!(quality_of(3), Quality::Cardinal);
assert_eq!(quality_of(6), Quality::Cardinal);
assert_eq!(quality_of(9), Quality::Cardinal);
}

#[test]
fn test_net_atp_economics() {
let engine = HarmonicEngine::new();
let labyrinth = Labyrinth::new(engine);

// Single aspect application: Square generates +7 ATP
let start = Position::from_sign(0);
let aspects = vec![AspectOp::Square]; // +7 ATP (PAST)
let result = labyrinth.reiterate(start, &aspects);

// At minimum, the first step generates 7.0 ATP
assert!(result.net_atp >= 7.0, "Square should generate ATP, got {}", result.net_atp);
assert!(result.iterations >= 1);

// Opposition consumes ATP
let aspects2 = vec![AspectOp::Opposition]; // -5 ATP (FUTURE)
let result2 = labyrinth.reiterate(start, &aspects2);

// The opposition step has negative delta
assert!(result2.thread[0].atp_delta < 0.0, "Opposition should consume ATP");
}

#[test]
fn test_display() {
let pos = Position::from_sign(4); // Leo
let display = format!("{}", pos);
assert!(display.contains("Leo"));
assert!(display.contains("Fire"));
}
}

