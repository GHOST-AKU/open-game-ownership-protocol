// SPDX-License-Identifier: Apache-2.0
// Shared byte types and cryptographic helpers used by the local verifier.
// These declarations are implementation plumbing, not a finished cross-engine SDK API.

// Read this header once per compilation unit, even when several files include it.
#pragma once
// Use the JSON value/parser type shared by protocol objects and saved state.
#include <nlohmann/json.hpp>
// Use fixed-size records for keys or rotation-kick offsets.
#include <array>
// Use explicit-width integer types for protocol values and key bytes.
#include <cstdint>
// Resolve profile paths and replace local key/cache files.
#include <filesystem>
// Remember JSON field names so duplicate keys can be rejected.
#include <set>
// Report named verification failures as C++ exceptions.
#include <stdexcept>
// Own native objects through smart pointers with automatic cleanup.
#include <memory>
// Use standard C++ strings at the native/backend boundary.
#include <string>
// Use variable-size byte buffers, board rows, and shape matrices.
#include <vector>

// Group these names together so they do not collide with unrelated game code.
namespace ogop
{
// JSON objects use the default ordered map of field names, which canonical() relies on.
using Json = nlohmann::json;
// Bytes carries raw binary data, without text encoding or a hidden terminator.
using Bytes = std::vector<uint8_t>;
// A device secret is exactly 32 bytes; keep it out of browser messages and exports.
using Secret = std::array<uint8_t, 32>;
// Keep these related fields together as one small data record.
struct Error : std::runtime_error
{
    // Give this frequently used type a short local name.
    using std::runtime_error::runtime_error;
};
// Turn a failed guard into a named error instead of carrying on with bad inputs.
void require(bool condition, const std::string &message);
// Parse bounded JSON while rejecting ambiguous keys, malformed text, and excessive nesting.
Json parse(const std::string &text);
// Produce the stable JSON spelling used by object hashes and signatures.
std::string canonical(const Json &value);
// Accept exactly the expected object fields; surprise fields do not sneak through.
void fields(const Json &object, std::initializer_list<const char *> names);
// Read a canonical unsigned decimal string with range and overflow checks.
uint64_t integer(const Json &value);
// Convert a decimal token identifier into a fixed 32-byte unsigned value.
Bytes uint256(const std::string &decimal);
// Convert big-endian bytes back into a decimal string without losing precision.
std::string decimal(const Bytes &bytes);
// Decode checked hexadecimal text into bytes.
Bytes unhex(const std::string &text);
// Encode bytes as lowercase hexadecimal, with an optional 0x prefix.
std::string hex(const Bytes &bytes, bool prefix = false);
// Compute the SHA-256 digest used by the protocol object-hash scheme.
Bytes sha256(const Bytes &bytes);
// Compute Ethereum-style Keccak-256 for addresses, trie keys, and EVM commitments.
Bytes keccak(const Bytes &bytes);
// Expose a string's existing UTF-8 bytes; no hidden normalization step.
Bytes utf8(const std::string &text);
// Join byte buffers in order; hashes care about every byte and its position.
Bytes concat(const Bytes &a, const Bytes &b);
// Hash the object kind, protocol domain, and canonical body together.
Bytes object_hash(const std::string &kind, const Json &object);
// Ask the cryptographic RNG for a bounded buffer, not the game's piece-shuffle RNG.
Bytes random_bytes(size_t length);
// Generate a valid secp256k1 secret instead of assuming any 32 bytes will do.
Secret create_secret();
// Derive and serialize the public point corresponding to the device secret.
Bytes public_key(const Secret &secret);
// Sign the specified digest with the local device key using the agreed wire encoding.
Bytes sign(const Secret &secret, const Bytes &digest);
// Recover the signer and reject signatures that do not meet the encoding rules.
std::string recover_address(const Bytes &signature, const Bytes &digest);
// Derive an EVM-style address from the uncompressed public key.
std::string key_address(const Bytes &key);
// Bind owner signatures to this local registry, chain, and message version.
Bytes domain_hash(const Json &deployment);
// Wrap the grant identity in its EIP-712 signing domain.
Bytes grant_digest(const Json &deployment, const Bytes &grant_id);
// Read bounded local data and apply the platform's key/cache protection rules.
Bytes protected_read(const std::filesystem::path &path);
// Protect the bytes, write a temporary file, and replace the target atomically.
void protected_write(const std::filesystem::path &path, const Bytes &bytes);
}
