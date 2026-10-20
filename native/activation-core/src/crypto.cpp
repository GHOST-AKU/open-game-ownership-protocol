// SPDX-License-Identifier: Apache-2.0
// THE BYTE TOOLBOX: parsing, hashing, signatures, and local secret storage.
// Signed bytes are picky eaters: spelling, ordering, and domains must stay exact.
// A device key proves key possession, not a unique or unmodifiable physical computer.

// Bring in hashing or signature helpers; gameplay randomness is not used for keys.
#include "ogop/crypto.h"
// Use Ethereum Keccak-256; it differs from standardized SHA3-256.
#include <ethash/keccak.h>
// Use SHA-256 for OGOP object identities and preserved-file hashes.
#include <openssl/sha.h>
// Use cryptographic random bytes for device keys and one-use challenges.
#include <openssl/rand.h>
// Use the curve library for validated keys, public points, and signatures.
#include <secp256k1.h>
// Enable signer recovery from the recoverable signatures used by Ethereum wallets.
#include <secp256k1_recovery.h>
// Use collection helpers such as copy, transform, min/max, and swap.
#include <algorithm>
// Read and write local files as exact binary bytes.
#include <fstream>
// Use numeric range information when checking integer and time boundaries.
#include <limits>
// Own native objects through smart pointers with automatic cleanup.
#include <memory>
// Windows gets its platform-specific storage path here.
#ifdef _WIN32
// Keep Windows macros from colliding with the standard min/max helpers.
#define NOMINMAX
// Use the Windows APIs required for protected storage and file replacement.
#include <windows.h>
// Use current-user Windows DPAPI to protect local key/cache bytes.
#include <dpapi.h>
// Use the alternative platform branch selected at compile time.
#else
// Create private Linux temporary files with exclusive open flags.
#include <fcntl.h>
// Check file ownership/permissions and set private directory permissions.
#include <sys/stat.h>
// Use Linux file writes, flushes, closes, and user IDs.
#include <unistd.h>
#endif

// Group these names together so they do not collide with unrelated game code.
namespace ogop
{
// Turn a failed guard into a named error instead of carrying on with bad inputs.
void require(bool condition, const std::string &message)
{
    if (!condition)
        throw Error(message);
}
// Expose a string's existing UTF-8 bytes; no hidden normalization step.
Bytes utf8(const std::string &s)
{
    return Bytes(s.begin(), s.end());
}
// Join byte buffers in order; hashes care about every byte and its position.
Bytes concat(const Bytes &a, const Bytes &b)
{
    Bytes out = a;
    out.insert(out.end(), b.begin(), b.end());
    return out;
}
// Parse bounded JSON while rejecting ambiguous keys, malformed text, and excessive nesting.
Json parse(const std::string &text)
{
    require(text.size() <= 2097152 && !(text.size() >= 3 && uint8_t(text[0]) == 0xef &&
                                        uint8_t(text[1]) == 0xbb && uint8_t(text[2]) == 0xbf),
            // Keep the input within the supported unambiguous data format.
            "MALFORMED");
    // Track a separate set of field names for each nested JSON object.
    std::vector<std::set<std::string>> keys;
    auto callback = [&](int depth, Json::parse_event_t event, Json &value)
    {
        // Cap nesting so a tiny input cannot send parsing down an endless staircase.
        require(depth <= 48, "JSON_DEPTH");
        // Push a fresh field-name set when a new JSON object begins.
        if (event == Json::parse_event_t::object_start)
            keys.emplace_back();
        // Inspect every object key while the parser still exposes duplicates.
        if (event == Json::parse_event_t::key)
        {
            const auto key = value.get<std::string>();
            require(std::all_of(key.begin(), key.end(),
                                [](unsigned char c) { return c >= 32 && c <= 126; }),
                    // Protocol field names use the restricted ASCII spelling.
                    "NON_ASCII_KEY");
            // Reject duplicate JSON keys so parsers cannot disagree about which value wins.
            require(!keys.empty() && keys.back().insert(key).second, "DUPLICATE_KEY");
        }
        // Pop this object's key set when its closing brace is reached.
        if (event == Json::parse_event_t::object_end)
            keys.pop_back();
        return true;
    };
    try
    {
        return Json::parse(text, callback);
    }
    catch (const Error &)
    {
        throw;
    }
    catch (...)
    {
        // Keep the input within the supported unambiguous data format.
        throw Error("MALFORMED");
    }
}
// Require protocol integers to arrive as decimal strings, not JSON floating-point numbers.
static void no_numbers(const Json &v)
{
    // Protocol integers travel as decimal strings to avoid precision surprises.
    require(!v.is_number() && !v.is_discarded(), "JSON_NUMBERS_FORBIDDEN");
    if (v.is_array() || v.is_object())
        for (const auto &child : v)
            no_numbers(child);
}
// Produce the stable JSON spelling used by object hashes and signatures.
std::string canonical(const Json &v)
{
    no_numbers(v);
    // Emit compact JSON; the map-backed object type supplies stable key ordering.
    return v.dump(-1, ' ', false, Json::error_handler_t::strict);
}
// Accept exactly the expected object fields; surprise fields do not sneak through.
void fields(const Json &o, std::initializer_list<const char *> names)
{
    // Reject extra or absent fields instead of guessing a schema.
    require(o.is_object() && o.size() == names.size(), "UNKNOWN_OR_MISSING_FIELD");
    for (auto n : names)
        // Require this schema field before reading its value.
        require(o.contains(n), "MISSING_FIELD");
}
// Read a canonical unsigned decimal string with range and overflow checks.
uint64_t integer(const Json &value)
{
    // Keep protocol integers in their exact string representation.
    require(value.is_string(), "INTEGER_NOT_STRING");
    const auto s = value.get<std::string>();
    // Accept canonical unsigned decimal spelling only.
    require(!s.empty() && s.size() <= 20 && (s.size() == 1 || s[0] != '0'), "INTEGER_FORMAT");
    uint64_t result = 0;
    for (char c : s)
    {
        // Accept canonical unsigned decimal spelling only.
        require(c >= '0' && c <= '9', "INTEGER_FORMAT");
        // Guard each decimal accumulation step before it can overflow.
        require(result <= (UINT64_MAX - uint64_t(c - '0')) / 10, "INTEGER_OVERFLOW");
        result = result * 10 + uint64_t(c - '0');
    }
    return result;
}
// Convert a decimal token identifier into a fixed 32-byte unsigned value.
Bytes uint256(const std::string &s)
{
    // Validate the complete token identifier before converting it.
    require(!s.empty() && s.size() <= 78 && (s.size() == 1 || s[0] != '0'), "UINT256_FORMAT");
    // Use a 32-byte accumulator so large token IDs never pass through floating-point arithmetic.
    Bytes result(32, 0);
    for (char c : s)
    {
        // Validate the complete token identifier before converting it.
        require(c >= '0' && c <= '9', "UINT256_FORMAT");
        unsigned carry = unsigned(c - '0');
        for (int i = 31; i >= 0; --i)
        {
            // Multiply the accumulated integer by ten and add this digit, one byte at a time.
            carry += unsigned(result[i]) * 10;
            // Keep this byte's low eight bits and carry the rest to the next byte.
            result[i] = uint8_t(carry);
            carry >>= 8;
        }
        // Do not truncate a token identifier that exceeds 256 bits.
        require(carry == 0, "UINT256_OVERFLOW");
    }
    return result;
}
// Convert big-endian bytes back into a decimal string without losing precision.
std::string decimal(const Bytes &bytes)
{
    std::string out = "0";
    for (auto byte : bytes)
    {
        // Convert another base-256 input byte into the decimal-string accumulator.
        unsigned carry = byte;
        for (auto it = out.rbegin(); it != out.rend(); ++it)
        {
            carry += unsigned(*it - '0') * 256;
            *it = char('0' + carry % 10);
            carry /= 10;
        }
        while (carry)
        {
            out.insert(out.begin(), char('0' + carry % 10));
            carry /= 10;
        }
    }
    return out;
}
// Decode checked hexadecimal text into bytes.
Bytes unhex(const std::string &text)
{
    // Accept an optional 0x prefix before reading pairs of hexadecimal digits.
    size_t start = text.rfind("0x", 0) == 0 ? 2 : 0;
    // Validate hex length and characters before decoding bytes.
    require((text.size() - start) % 2 == 0 && text.size() <= 4194306, "HEX_FORMAT");
    Bytes result;
    // Turn one lowercase hexadecimal character into its 0..15 value.
    auto nibble = [](char c) -> uint8_t
    {
        if (c >= '0' && c <= '9')
            return uint8_t(c - '0');
        if (c >= 'a' && c <= 'f')
            return uint8_t(c - 'a' + 10);
        throw Error("LOWERCASE_HEX_REQUIRED");
    };
    for (size_t i = start; i < text.size(); i += 2)
        result.push_back(uint8_t(nibble(text[i]) * 16 + nibble(text[i + 1])));
    return result;
}
// Encode bytes as lowercase hexadecimal, with an optional 0x prefix.
std::string hex(const Bytes &bytes, bool prefix)
{
    static const char *d = "0123456789abcdef";
    std::string out = prefix ? "0x" : "";
    for (auto b : bytes)
    {
        // Write the high half of this byte first.
        out += d[b >> 4];
        // Write the low half second, producing two hex characters per byte.
        out += d[b & 15];
    }
    return out;
}
// Compute the SHA-256 digest used by the protocol object-hash scheme.
Bytes sha256(const Bytes &b)
{
    Bytes out(32);
    SHA256(b.data(), b.size(), out.data());
    return out;
}
// Compute Ethereum-style Keccak-256 for addresses, trie keys, and EVM commitments.
Bytes keccak(const Bytes &b)
{
    auto hash = ethash_keccak256(b.data(), b.size());
    return Bytes(hash.bytes, hash.bytes + 32);
}
// Hash the object kind, protocol domain, and canonical body together.
Bytes object_hash(const std::string &kind, const Json &o)
{
    return sha256(utf8("OGOP/0.2/" + kind + "\n" + canonical(o)));
}
// Ask the cryptographic RNG for a bounded buffer, not the game's piece-shuffle RNG.
Bytes random_bytes(size_t n)
{
    // Bound requested random-buffer size before allocation.
    require(n <= 4096, "RANDOM_LIMIT");
    Bytes out(n);
    // Cryptographic randomness must succeed; there is no weak fallback.
    require(RAND_bytes(out.data(), int(n)) == 1, "RNG_FAILED");
    return out;
}
// Create and reuse the curve-library context; it contains no wallet account.
static secp256k1_context *context()
{
    static auto pointer = []()
    {
        auto *p = secp256k1_context_create(SECP256K1_CONTEXT_SIGN | SECP256K1_CONTEXT_VERIFY);
        // Randomize the curve context with cryptographic entropy.
        auto entropy = random_bytes(32);
        require(secp256k1_context_randomize(p, entropy.data()) == 1, "SECP_CONTEXT");
        return p;
    }();
    return pointer;
}
// Generate a valid secp256k1 secret instead of assuming any 32 bytes will do.
Secret create_secret()
{
    Secret out{};
    do
    {
        auto bytes = random_bytes(32);
        std::copy(bytes.begin(), bytes.end(), out.begin());
    // Retry until the random 32-byte candidate is a valid curve secret.
    } while (!secp256k1_ec_seckey_verify(context(), out.data()));
    return out;
}
// Derive and serialize the public point corresponding to the device secret.
Bytes public_key(const Secret &s)
{
    secp256k1_pubkey key;
    require(secp256k1_ec_pubkey_create(context(), &key, s.data()) == 1, "DEVICE_KEY");
    // Reserve the 65-byte uncompressed public key or recoverable signature used by this function.
    Bytes out(65);
    size_t size = 65;
    require(secp256k1_ec_pubkey_serialize(context(), out.data(), &size, &key,
                                          SECP256K1_EC_UNCOMPRESSED) == 1,
            "DEVICE_KEY");
    return out;
}
// Sign the specified digest with the local device key using the agreed wire encoding.
Bytes sign(const Secret &s, const Bytes &digest)
{
    require(digest.size() == 32, "DIGEST_SIZE");
    secp256k1_ecdsa_recoverable_signature sig;
    require(secp256k1_ecdsa_sign_recoverable(context(), &sig, digest.data(), s.data(), nullptr,
                                             nullptr) == 1,
            "SIGNATURE");
    // Reserve the 65-byte uncompressed public key or recoverable signature used by this function.
    Bytes out(65);
    int recovery = 0;
    // Write the signature as r and s, followed below by its recovery ID.
    secp256k1_ecdsa_recoverable_signature_serialize_compact(context(), out.data(), &recovery, &sig);
    // Accept only the two recovery IDs supported by this wire format.
    require(recovery <= 1, "RECOVERY_ID");
    // Put the recovery ID in the final byte of the 65-byte wire signature.
    out[64] = uint8_t(recovery);
    return out;
}
// Derive an EVM-style address from the uncompressed public key.
std::string key_address(const Bytes &key)
{
    require(key.size() == 65 && key[0] == 4, "PUBLIC_KEY");
    secp256k1_pubkey parsed;
    require(secp256k1_ec_pubkey_parse(context(), &parsed, key.data(), key.size()) == 1,
            "PUBLIC_KEY");
    // Hash the uncompressed public point without its leading format byte.
    auto hash = keccak(Bytes(key.begin() + 1, key.end()));
    // Use the final 20 hash bytes as the lowercase Ethereum-style address.
    return hex(Bytes(hash.end() - 20, hash.end()), true);
}
// Recover the signer and reject signatures that do not meet the encoding rules.
std::string recover_address(const Bytes &signature, const Bytes &digest)
{
    require(signature.size() == 65 && digest.size() == 32, "SIGNATURE_SIZE");
    int recovery = signature[64];
    // Accept wallet-style recovery IDs 27/28 by translating them to 0/1.
    if (recovery >= 27)
        recovery -= 27;
    // Accept only the two recovery IDs supported by this wire format.
    require(recovery <= 1, "RECOVERY_ID");
    secp256k1_ecdsa_recoverable_signature sig;
    require(secp256k1_ecdsa_recoverable_signature_parse_compact(context(), &sig, signature.data(),
                                                                recovery) == 1,
            "SIGNATURE");
    secp256k1_ecdsa_signature normal, normalized;
    secp256k1_ecdsa_recoverable_signature_convert(context(), &normal, &sig);
    // Require low-s form, preventing a second malleable signature spelling.
    require(secp256k1_ecdsa_signature_normalize(context(), &normalized, &normal) == 0, "HIGH_S");
    secp256k1_pubkey key;
    // Recover the public key that actually signed this digest.
    require(secp256k1_ecdsa_recover(context(), &key, &sig, digest.data()) == 1, "SIGNATURE");
    // Reserve the 65-byte uncompressed public key or recoverable signature used by this function.
    Bytes out(65);
    size_t size = 65;
    secp256k1_ec_pubkey_serialize(context(), out.data(), &size, &key, SECP256K1_EC_UNCOMPRESSED);
    return key_address(out);
}
// Left-pad a 20-byte address into the 32-byte word EIP-712 encoding expects.
static Bytes word_address(const std::string &s)
{
    auto out = unhex(s);
    require(out.size() == 20, "ADDRESS");
    out.insert(out.begin(), 12, 0);
    return out;
}
// Bind owner signatures to this local registry, chain, and message version.
Bytes domain_hash(const Json &d)
{
    Bytes out;
    for (
        const auto &part : std::vector<Bytes>{
            keccak(utf8(
                "EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)")),
            keccak(utf8("OGOP Local MVP")), keccak(utf8("0.1")), uint256("31337"),
            word_address(d.at("registry").get<std::string>())})
        out = concat(out, part);
    return keccak(out);
}
// Wrap the grant identity in its EIP-712 signing domain.
Bytes grant_digest(const Json &d, const Bytes &id)
{
    auto value = concat(keccak(utf8("DeviceGrant(bytes32 grantHash,bytes32 profileHash)")), id);
    value = concat(value, unhex(d.at("profile_hash")));
    // Use the EIP-712 prefix, domain hash, and typed-message hash in that exact order.
    return keccak(concat(Bytes{0x19, 0x01}, concat(domain_hash(d), keccak(value))));
}

// Read bounded local data and apply the platform's key/cache protection rules.
Bytes protected_read(const std::filesystem::path &path)
{
    std::ifstream file(path, std::ios::binary);
    // Stop if the protected local file cannot be read completely.
    require(bool(file), "STORAGE_READ_FAILED");
    // Measure the stored file before choosing a buffer size.
    file.seekg(0, std::ios::end);
    auto length = file.tellg();
    // Bound file size before allocating a read buffer.
    require(length >= 0 && length <= 4194304, "STORAGE_SIZE");
    // Rewind to the beginning before reading the bounded file.
    file.seekg(0);
    Bytes data(size_t(length), 0);
    file.read(reinterpret_cast<char *>(data.data()), std::streamsize(data.size()));
    // Stop if the protected local file cannot be read completely.
    require(bool(file) || data.empty(), "STORAGE_READ_FAILED");
// Windows gets its platform-specific storage path here.
#ifdef _WIN32
    DATA_BLOB input{DWORD(data.size()), data.data()}, output{};
    // Unprotect bytes with the same Windows user context that stored them.
    require(CryptUnprotectData(&input, nullptr, nullptr, nullptr, nullptr,
                               CRYPTPROTECT_UI_FORBIDDEN, &output) != 0,
            // Ask the current Windows user's DPAPI to unlock these local bytes.
            "KEYSTORE_DECRYPT_FAILED");
    // Copy the decrypted Windows bytes before releasing the OS-owned buffer.
    Bytes plain(output.pbData, output.pbData + output.cbData);
    // Wipe this temporary secret buffer when its useful job is finished.
    SecureZeroMemory(output.pbData, output.cbData);
    // Release the memory returned by the Windows protection API.
    LocalFree(output.pbData);
    return plain;
// Use the alternative platform branch selected at compile time.
#else
    // Keep these related fields together as one small data record.
    struct stat info{};
    require(::stat(path.c_str(), &info) == 0 && info.st_uid == getuid() &&
                (info.st_mode & 0077) == 0,
            // Require the current Linux user to own a private-permission key file.
            "KEYSTORE_PERMISSIONS");
    // On this platform branch, return the permission-checked bytes as stored.
    return data;
#endif
}
// Protect the bytes, write a temporary file, and replace the target atomically.
void protected_write(const std::filesystem::path &path, const Bytes &bytes)
{
    // Create the profile folder before writing its device key or cache.
    std::filesystem::create_directories(path.parent_path());
    Bytes data = bytes;
// Windows gets its platform-specific storage path here.
#ifdef _WIN32
    DATA_BLOB input{DWORD(data.size()), data.data()}, output{};
    // Protect bytes with the current Windows user's DPAPI context.
    require(CryptProtectData(&input, L"OGOP local device data", nullptr, nullptr, nullptr,
                             CRYPTPROTECT_UI_FORBIDDEN, &output) != 0,
            // Protect the local data for the current Windows user before storing it.
            "KEYSTORE_ENCRYPT_FAILED");
    data.assign(output.pbData, output.pbData + output.cbData);
    // Release the memory returned by the Windows protection API.
    LocalFree(output.pbData);
// Use the alternative platform branch selected at compile time.
#else
    // Keep the local profile directory private to its user.
    require(::chmod(path.parent_path().c_str(), 0700) == 0, "STORAGE_PERMISSIONS");
#endif
    auto temp = path;
    // Use a random temporary filename so concurrent leftovers do not overwrite the target early.
    temp += "." + hex(random_bytes(8)) + ".tmp";
// Windows gets its platform-specific storage path here.
#ifdef _WIN32
    {
        std::ofstream file(temp, std::ios::binary | std::ios::trunc);
        // Report an unsuccessful write instead of claiming the cache was saved.
        require(bool(file), "STORAGE_WRITE_FAILED");
        file.write(reinterpret_cast<const char *>(data.data()), std::streamsize(data.size()));
        // Flush the stream before attempting to publish its replacement file.
        file.flush();
        // Report an unsuccessful write instead of claiming the cache was saved.
        require(bool(file), "STORAGE_WRITE_FAILED");
    }
    // Replace the Windows cache file only after the temporary write completed.
    if (!MoveFileExW(temp.c_str(), path.c_str(),
                     MOVEFILE_REPLACE_EXISTING | MOVEFILE_WRITE_THROUGH))
    {
        std::filesystem::remove(temp);
        // Only a completed replacement should become the next cache file.
        throw Error("STORAGE_REPLACE_FAILED");
    }
// Use the alternative platform branch selected at compile time.
#else
    // Use private Linux permissions and exclusive creation for the temporary file.
    int fd = ::open(temp.c_str(), O_WRONLY | O_CREAT | O_EXCL, 0600);
    // Report an unsuccessful write instead of claiming the cache was saved.
    require(fd >= 0, "STORAGE_WRITE_FAILED");
    size_t offset = 0;
    while (offset < data.size())
    {
        // Handle partial OS writes by continuing from the number of bytes actually written.
        auto n = ::write(fd, data.data() + offset, data.size() - offset);
        if (n <= 0)
        {
            ::close(fd);
            ::unlink(temp.c_str());
            // Report an unsuccessful write instead of claiming the cache was saved.
            throw Error("STORAGE_WRITE_FAILED");
        }
        // Advance only by the bytes the OS confirmed it wrote.
        offset += size_t(n);
    }
    // Ask the OS to flush file data before publishing the replacement.
    bool synced = ::fsync(fd) == 0;
    ::close(fd);
    // Publish this completed protected file; this path is a key/cache, not an NFT export.
    if (!synced || ::rename(temp.c_str(), path.c_str()) != 0)
    {
        ::unlink(temp.c_str());
        // Only a completed replacement should become the next cache file.
        throw Error("STORAGE_REPLACE_FAILED");
    }
#endif
}
}
