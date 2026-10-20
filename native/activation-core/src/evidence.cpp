// SPDX-License-Identifier: Apache-2.0
// THE EVIDENCE CHECKPOINT: decode the package and follow its proof back to a state root.
// Reading route: RLP helpers -> trie_value() -> verify_bundle() -> LocalNode.
// The local node supplies the accepted head; this file does not verify production consensus.

// Make these declarations available to the module below.
#include "ogop/evidence.h"
// Read the fixed local JSON-RPC endpoint through the bounded HTTP client.
#include <curl/curl.h>
// Use collection helpers such as copy, transform, min/max, and swap.
#include <algorithm>
// Normalize the RPC proof address without rewriting signed objects.
#include <cctype>
// Look up trie nodes or rotation transitions by their keys.
#include <map>
// Own native objects through smart pointers with automatic cleanup.
#include <memory>

// Group these names together so they do not collide with unrelated game code.
namespace ogop
{
// Build the short or long RLP length prefix for the exact payload size.
static Bytes length_prefix(size_t n, uint8_t short_offset, uint8_t long_offset)
{
    // Short RLP payloads carry their length directly in a single prefix byte.
    if (n < 56)
        return Bytes{uint8_t(short_offset + n)};
    Bytes length;
    // Long RLP payloads encode the length itself in big-endian bytes.
    for (auto v = n; v; v >>= 8)
        length.insert(length.begin(), uint8_t(v));
    Bytes out{uint8_t(long_offset + length.size())};
    return concat(out, length);
}
// Encode one byte string with Ethereum's canonical RLP rules.
Bytes encode_rlp_string(const Bytes &bytes)
{
    // A single small byte is already its own canonical RLP string.
    if (bytes.size() == 1 && bytes[0] < 128)
        return bytes;
    return concat(length_prefix(bytes.size(), 0x80, 0xb7), bytes);
}
// Wrap already encoded child items in a single RLP list.
Bytes encode_rlp_list(const std::vector<Bytes> &items)
{
    Bytes body;
    for (const auto &item : items)
        body = concat(body, item);
    return concat(length_prefix(body.size(), 0xc0, 0xf7), body);
}
// Walk one bounded RLP item, including its children, without trusting claimed lengths.
static Rlp decode(const Bytes &bytes, size_t &position, size_t limit, unsigned depth)
{
    // Stay within the byte buffer and recursion budget before reading another RLP item.
    require(depth <= 32 && position < limit && limit <= bytes.size(), "RLP_BOUNDS");
    const auto start = position;
    // Read the prefix that tells us whether this is a byte, string, or list.
    uint8_t tag = bytes[position++];
    if (tag < 0x80)
        return Rlp{Bytes{tag}, Bytes{tag}, false, {}};
    // RLP list prefixes begin at 0xc0; lower prefixes describe strings.
    bool list = tag >= 0xc0;
    size_t length = 0;
    if ((!list && tag <= 0xb7) || (list && tag <= 0xf7))
        length = tag - (list ? 0xc0 : 0x80);
    else
    {
        size_t count = tag - (list ? 0xf7 : 0xb7);
        require(count <= sizeof(size_t) && position + count <= limit && bytes[position] != 0,
                // Check claimed length bytes and arithmetic before trusting the payload size.
                "RLP_LENGTH");
        for (size_t i = 0; i < count; ++i)
        {
            // Check claimed length bytes and arithmetic before trusting the payload size.
            require(length <= (SIZE_MAX - bytes[position]) / 256, "RLP_LENGTH");
            length = length * 256 + bytes[position++];
        }
        // Reject alternate RLP spellings of a value that has a shorter canonical form.
        require(length >= 56, "RLP_NONCANONICAL");
    }
    // Stay within the byte buffer and recursion budget before reading another RLP item.
    require(length <= limit - position, "RLP_BOUNDS");
    size_t end = position + length;
    Rlp result;
    result.list = list;
    if (list)
    {
        while (position < end)
            // Decode each child strictly inside the enclosing list's byte boundary.
            result.children.push_back(decode(bytes, position, end, depth + 1));
    }
    else
    {
        // Reject alternate RLP spellings of a value that has a shorter canonical form.
        require(!(length == 1 && bytes[position] < 0x80), "RLP_NONCANONICAL");
        result.data = Bytes(bytes.begin() + position, bytes.begin() + end);
        position = end;
    }
    // Keep the original encoded bytes as well as decoded data for embedded trie references.
    result.raw = Bytes(bytes.begin() + start, bytes.begin() + end);
    return result;
}
// Decode one complete RLP value and reject any trailing hitchhiker bytes.
Rlp decode_rlp(const Bytes &bytes)
{
    size_t position = 0;
    auto result = decode(bytes, position, bytes.size(), 0);
    // One package must decode completely; reject trailing bytes.
    require(position == bytes.size(), "RLP_TRAILING");
    return result;
}
// Turn an RPC hex quantity into minimal big-endian bytes.
static Bytes quantity(const std::string &s)
{
    // Require the RPC quantity prefix and a nonempty value.
    require(s.rfind("0x", 0) == 0 && s.size() >= 3, "RPC_QUANTITY");
    auto value = s.substr(2);
    if (value.size() % 2)
        value = "0" + value;
    auto bytes = unhex(value);
    // Strip leading zero bytes to produce a minimal integer payload.
    while (!bytes.empty() && bytes.front() == 0)
        bytes.erase(bytes.begin());
    return bytes;
}
// Format a local integer as the canonical hexadecimal RPC quantity.
static std::string quantity_of(uint64_t value)
{
    auto bytes = uint256(std::to_string(value));
    while (bytes.size() > 1 && bytes.front() == 0)
        bytes.erase(bytes.begin());
    auto text = hex(bytes);
    if (text[0] == '0')
        text.erase(text.begin());
    return "0x" + text;
}
// Left-pad a value to the fixed word width used by storage-key calculations.
static Bytes padded(Bytes bytes, size_t size = 32)
{
    // Do not squeeze an oversized value into a shorter storage word.
    require(bytes.size() <= size, "WORD_SIZE");
    bytes.insert(bytes.begin(), size - bytes.size(), 0);
    return bytes;
}
// Split every byte into two four-bit steps for walking the Merkle Patricia trie.
static Bytes nibbles(const Bytes &bytes)
{
    Bytes out;
    for (auto b : bytes)
    {
        out.push_back(b >> 4);
        out.push_back(b & 15);
    }
    return out;
}
// Read either an embedded trie node or the reference to its hashed child.
static Bytes child_reference(const Rlp &node)
{
    return node.list ? node.raw : node.data;
}
// Follow a bounded proof path from the supplied root to its committed value.
static Bytes trie_value(const Bytes &root, const Bytes &key, const Json &proof)
{
    require(root.size() == 32 && key.size() == 32 && proof.is_array() && proof.size() <= 128,
            // Require the expected root/key sizes and a bounded proof-node array.
            "PROOF_FORMAT");
    std::map<std::string, Bytes> nodes;
    size_t total = 0;
    for (const auto &entry : proof)
    {
        auto bytes = unhex(entry.get<std::string>());
        total += bytes.size();
        // Cap each node and the total proof bytes before doing more work.
        require(bytes.size() <= 65536 && total <= 2097152, "PROOF_LIMIT");
        // Index each supplied trie node by its actual hash, not by its position in the array.
        nodes.emplace(hex(keccak(bytes)), bytes);
    }
    // Turn the hashed lookup key into the trie's sequence of four-bit path steps.
    auto path = nibbles(key);
    size_t cursor = 0;
    // Begin at the state/storage root whose identity was checked by the caller.
    Bytes reference = root;
    // Bound the walk even if a malicious proof tries to create a cycle.
    for (unsigned step = 0; step < 128; ++step)
    {
        Bytes encoded;
        // A 32-byte reference is a hash; find the supplied node with that exact hash.
        if (reference.size() == 32)
        {
            auto it = nodes.find(hex(reference));
            // Every hashed child reference must resolve to a supplied proof node.
            require(it != nodes.end(), "MISSING_PROOF_NODE");
            encoded = it->second;
        }
        else
        {
            // An embedded trie reference must have a valid short encoded size.
            require(!reference.empty() && reference.size() < 32, "PROOF_REFERENCE");
            encoded = reference;
        }
        auto node = decode_rlp(encoded);
        // Require a branch, extension, or leaf with the expected RLP structure.
        require(node.list, "PROOF_NODE");
        // A branch node has sixteen nibble exits plus a value slot.
        if (node.children.size() == 17)
        {
            if (cursor == path.size())
            {
                // Read the leaf value only from a byte string in the expected location.
                require(!node.children[16].list, "PROOF_VALUE");
                return node.children[16].data;
            }
            // Follow the exit selected by the next nibble in our lookup key.
            reference = child_reference(node.children[path[cursor++]]);
            continue;
        }
        require(node.children.size() == 2 && !node.children[0].list &&
                    !node.children[0].data.empty(),
                // Require a branch, extension, or leaf with the expected RLP structure.
                "PROOF_NODE");
        // Expand the compact extension/leaf path before comparing it with the remaining lookup key.
        auto compact = nibbles(node.children[0].data);
        uint8_t flags = compact[0];
        // Decode the trie's path flags and canonical padding before advancing.
        require(flags <= 3, "PROOF_COMPACT_PATH");
        // The flag bits distinguish a leaf from an extension and an odd path from an even path.
        bool leaf = (flags & 2) != 0, odd = (flags & 1) != 0;
        if (!odd)
            // Decode the trie's path flags and canonical padding before advancing.
            require(compact.size() >= 2 && compact[1] == 0, "PROOF_COMPACT_PATH");
        // Remove the compact-path flag and optional padding nibbles.
        compact.erase(compact.begin(), compact.begin() + (odd ? 1 : 2));
        require((leaf || !compact.empty()) && cursor + compact.size() <= path.size(), "PROOF_PATH");
        require(std::equal(compact.begin(), compact.end(), path.begin() + cursor),
                "PROOF_PATH_MISMATCH");
        // Consume only the path segment that matched this node.
        cursor += compact.size();
        // A leaf must finish the whole key; a matching prefix alone is not enough.
        if (leaf)
        {
            require(cursor == path.size() && !node.children[1].list, "PROOF_PATH_MISMATCH");
            return node.children[1].data;
        }
        reference = child_reference(node.children[1]);
    }
    throw Error("PROOF_DEPTH");
}
// Collect the Cancun header fields in the exact order needed to rebuild its hash.
static Json header_from_rpc(const Json &block)
{
    std::vector<Bytes> items;
    for (const auto *key : {"parentHash", "sha3Uncles", "miner", "stateRoot", "transactionsRoot",
                            "receiptsRoot", "logsBloom"})
        items.push_back(encode_rlp_string(unhex(block.at(key))));
    for (const auto *key : {"difficulty", "number", "gasLimit", "gasUsed", "timestamp"})
        items.push_back(encode_rlp_string(quantity(block.at(key))));
    for (const auto *key : {"extraData", "mixHash", "nonce"})
        items.push_back(encode_rlp_string(unhex(block.at(key))));
    items.push_back(encode_rlp_string(quantity(block.at("baseFeePerGas"))));
    items.push_back(encode_rlp_string(unhex(block.at("withdrawalsRoot"))));
    items.push_back(encode_rlp_string(quantity(block.at("blobGasUsed"))));
    items.push_back(encode_rlp_string(quantity(block.at("excessBlobGas"))));
    items.push_back(encode_rlp_string(unhex(block.at("parentBeaconBlockRoot"))));
    require(!block.contains("requestsHash") || block.at("requestsHash").is_null(),
            "CANCUN_PROFILE_REQUIRED");
    // Rebuild the header bytes in the supported Cancun field order.
    auto encoded = encode_rlp_list(items);
    require(hex(keccak(encoded), true) == block.at("hash"), "HEADER_HASH_MISMATCH");
    return Json{{"rlp", hex(encoded, true)},
                {"hash", block.at("hash")},
                {"height", decimal(quantity(block.at("number")))},
                {"time", decimal(quantity(block.at("timestamp")))},
                {"state_root", block.at("stateRoot")},
                {"parent_hash", block.at("parentHash")}};
}
// Rebuild and compare the header hash; consensus head selection remains a local trust input.
static void verify_header(const Json &header)
{
    fields(header, {"rlp", "hash", "height", "time", "state_root", "parent_hash"});
    auto raw = unhex(header.at("rlp"));
    require(hex(keccak(raw), true) == header.at("hash"), "HEADER_HASH_MISMATCH");
    // Decode the hashed header so claimed root, time, and height can be checked against its bytes.
    auto tree = decode_rlp(raw);
    require(tree.list && tree.children.size() == 20, "CANCUN_HEADER_REQUIRED");
    require(hex(tree.children[3].data, true) == header.at("state_root") &&
                hex(tree.children[0].data, true) == header.at("parent_hash"),
            "HEADER_FIELDS");
    require(decimal(tree.children[8].data) == header.at("height") &&
                decimal(tree.children[11].data) == header.at("time"),
            "HEADER_FIELDS");
    integer(header.at("height"));
    integer(header.at("time"));
}
// Build the logical commitment key for a license or grant.
static Bytes fact_key(const std::string &kind, const std::string &id)
{
    return keccak(concat(keccak(utf8(kind)), kind == "OGOP_LICENSE" ? uint256(id) : unhex(id)));
}
// Turn that logical key into the actual slot-zero mapping storage location.
static Bytes storage_key(const Bytes &fact)
{
    // Solidity locates mapping entries with keccak(key || slot); facts deliberately lives at slot zero.
    return keccak(concat(fact, Bytes(32, 0)));
}
// Connect code identity, account proof, storage proof, and returned snapshot bytes.
Json verify_bundle(const Json &deployment, const Json &bundle)
{
    fields(bundle, {"header", "license", "grant", "proof"});
    const auto &header = bundle.at("header");
    verify_header(header);
    const auto &proof = bundle.at("proof");
    require(proof.at("address") == deployment.at("registry"), "REGISTRY_MISMATCH");
    // Prove this registry account exists under the supplied header's state root.
    auto accountRlp =
        trie_value(unhex(header.at("state_root")), keccak(unhex(deployment.at("registry"))),
                   proof.at("accountProof"));
    auto account = decode_rlp(accountRlp);
    require(account.list && account.children.size() == 4, "ACCOUNT_PROOF");
    // Take the contract storage root from the proved account, not an unverified RPC label.
    auto storageRoot = account.children[2].data;
    require(storageRoot.size() == 32 &&
                // Tie this operation to the deployed contract code expected by the game.
                hex(account.children[3].data, true) == deployment.at("code_hash"),
            "CODE_IDENTITY");
    const auto &license = bundle.at("license");
    const auto &grant = bundle.at("grant");
    // Pair each expected storage slot with the hash of its canonical snapshot.
    std::vector<std::pair<Bytes, Bytes>> expected{
        {storage_key(fact_key("OGOP_LICENSE", license.at("token_id"))),
         keccak(utf8(canonical(license)))}};
    // When a grant is included, require its own commitment proof too.
    if (!grant.is_null())
        expected.push_back({storage_key(fact_key(
                                "OGOP_GRANT", hex(object_hash("DeviceGrant", grant.at("grant"))))),
                            keccak(utf8(canonical(grant)))});
    require(proof.at("storageProof").is_array() &&
                proof.at("storageProof").size() == expected.size(),
            "STORAGE_PROOF_COUNT");
    for (const auto &[key, value] : expected)
    {
        bool found = false;
        for (const auto &item : proof.at("storageProof"))
            // Match proofs by storage key, so their input order cannot change the result.
            if (padded(quantity(item.at("key"))) == key)
            {
                require(!found, "DUPLICATE_STORAGE_PROOF");
                // Walk the storage trie using the account proof's authenticated storage root.
                auto raw = trie_value(storageRoot, keccak(key), item.at("proof"));
                auto decoded = decode_rlp(raw);
                require(!decoded.list && padded(decoded.data) == value &&
                            padded(quantity(item.at("value"))) == value,
                        "STORAGE_PROOF_MISMATCH");
                // Mark this one expected slot as present after its value checks pass.
                found = true;
            }
        require(found, "MISSING_STORAGE_PROOF");
    }
    return bundle;
}
// Collect a bounded HTTP response body for the local RPC request.
static size_t receive(char *data, size_t size, size_t count, void *context)
{
    auto &out = *static_cast<std::string *>(context);
    // Compute the byte count offered by the HTTP callback before growing the response buffer.
    size_t n = size * count;
    if (n > 2097152 || out.size() > 2097152 - n)
        return 0;
    out.append(data, n);
    return n;
}
// Send JSON-RPC only to the fixed local endpoint with bounded time and response size.
Json LocalNode::rpc(const std::string &method, const Json &params)
{
    require(deployment_.at("rpc_url") == "http://127.0.0.1:8545", "LOCAL_RPC_REQUIRED");
    static const auto initialized = []()
    {
        // Require a working HTTP handle before setting up the RPC request.
        require(curl_global_init(CURL_GLOBAL_DEFAULT) == CURLE_OK, "CURL_INIT");
        return true;
    }();
    (void)initialized;
    std::unique_ptr<CURL, decltype(&curl_easy_cleanup)> curl(curl_easy_init(), curl_easy_cleanup);
    // Require a working HTTP handle before setting up the RPC request.
    require(bool(curl), "CURL_INIT");
    auto request =
        Json{{"jsonrpc", "2.0"}, {"id", 1}, {"method", method}, {"params", params}}.dump();
    std::string response;
    auto *headers = curl_slist_append(nullptr, "Content-Type: application/json");
    curl_easy_setopt(curl.get(), CURLOPT_URL, "http://127.0.0.1:8545");
    // Ignore proxy settings for this explicitly local RPC connection.
    curl_easy_setopt(curl.get(), CURLOPT_PROXY, "");
    // Do not follow an RPC redirect to another endpoint.
    curl_easy_setopt(curl.get(), CURLOPT_FOLLOWLOCATION, 0L);
    // Bound connection setup to 1.5 seconds.
    curl_easy_setopt(curl.get(), CURLOPT_CONNECTTIMEOUT_MS, 1500L);
    // Bound the complete RPC call to five seconds.
    curl_easy_setopt(curl.get(), CURLOPT_TIMEOUT_MS, 5000L);
    curl_easy_setopt(curl.get(), CURLOPT_HTTPHEADER, headers);
    curl_easy_setopt(curl.get(), CURLOPT_POSTFIELDS, request.c_str());
    // Use the bounded body collector instead of an unlimited response buffer.
    curl_easy_setopt(curl.get(), CURLOPT_WRITEFUNCTION, receive);
    curl_easy_setopt(curl.get(), CURLOPT_WRITEDATA, &response);
    auto status = curl_easy_perform(curl.get());
    curl_slist_free_all(headers);
    // A connection failure is an infrastructure error, not proof that no NFT exists.
    require(status == CURLE_OK, "NODE_UNAVAILABLE");
    long httpStatus = 0;
    curl_easy_getinfo(curl.get(), CURLINFO_RESPONSE_CODE, &httpStatus);
    // Require a successful local RPC HTTP response before reading its result.
    require(httpStatus == 200, "NODE_HTTP_ERROR");
    // Parse the bounded RPC envelope before reading its result.
    auto parsed = parse(response);
    require(!parsed.contains("error"), "NODE_RPC_ERROR:" + method);
    require(parsed.contains("result") && !parsed.at("result").is_null(), "NODE_RESULT_UNKNOWN");
    return parsed.at("result");
}
// Fetch the requested block header through the local RPC helper.
Json LocalNode::header_at(const std::string &quantity_)
{
    return header_from_rpc(rpc("eth_getBlockByNumber", Json::array({quantity_, false})));
}
// Read a contract snapshot at the same block used for its storage proof.
static Json call_snapshot(LocalNode &node, const Json &deployment, const std::string &selector,
                          const Bytes &argument, const std::string &block)
{
    auto signature = keccak(utf8(selector));
    signature.resize(4);
    auto calldata = concat(signature, argument);
    auto raw = unhex(node.rpc("eth_call", Json::array({Json{{"to", deployment.at("registry")},
                                                            {"data", hex(calldata, true)}},
                                                       block}))
                         .get<std::string>());
    require(raw.size() >= 64, "SNAPSHOT_ENCODING");
    auto offset = integer(Json(decimal(Bytes(raw.begin(), raw.begin() + 32))));
    require(offset == 32, "SNAPSHOT_OFFSET");
    auto length = integer(Json(decimal(Bytes(raw.begin() + 32, raw.begin() + 64))));
    require(length <= 65536 && length <= raw.size() - 64, "SNAPSHOT_SIZE");
    std::string text(raw.begin() + 64, raw.begin() + 64 + length);
    auto result = parse(text);
    require(canonical(result) == text, "SNAPSHOT_NOT_CANONICAL");
    return result;
}
// Collect one block-consistent package of header, snapshots, code, and proofs.
Json LocalNode::bundle(const std::string &token, const std::string &grant)
{
    // Confirm the expected local network before trusting the selected wallet or node context.
    require(rpc("eth_chainId", Json::array()) == "0x7a69", "CHAIN_ID");
    require(rpc("eth_getBlockByNumber", Json::array({"0x0", false})).at("hash") ==
                // Check genesis identity too; a matching chain number alone is not enough.
                deployment_.at("genesis_hash"),
            "GENESIS_MISMATCH");
    // Choose one local head, then pin every following read to its height.
    auto header = header_at("latest");
    auto block = quantity_of(integer(header.at("height")));
    auto code = unhex(
        rpc("eth_getCode", Json::array({deployment_.at("registry"), block})).get<std::string>());
    // Tie this operation to the deployed contract code expected by the game.
    require(hex(keccak(code), true) == deployment_.at("code_hash"), "CODE_IDENTITY");
    auto license =
        call_snapshot(*this, deployment_, "licenseSnapshot(uint256)", uint256(token), block);
    Json registration = nullptr;
    Json keys = Json::array({hex(storage_key(fact_key("OGOP_LICENSE", token)), true)});
    if (!grant.empty())
    {
        registration =
            call_snapshot(*this, deployment_, "grantSnapshot(bytes32)", unhex(grant), block);
        keys.push_back(hex(storage_key(fact_key("OGOP_GRANT", grant)), true));
    }
    // Ask the node for account and storage proofs at that same block.
    auto proof = rpc("eth_getProof", Json::array({deployment_.at("registry"), keys, block}));
    // Some nodes return mixed-case addresses. Normalize only this transport address.
    auto proofAddress = proof.at("address").get<std::string>();
    std::transform(proofAddress.begin(), proofAddress.end(), proofAddress.begin(),
                   [](unsigned char c) { return char(std::tolower(c)); });
    proof["address"] = proofAddress;
    // Refuse incompatible accepted histories rather than silently switching branches.
    require(header_at(block).at("hash") == header.at("hash"), "CHAIN_CONFLICT");
    return verify_bundle(
        deployment_,
        Json{{"header", header}, {"license", license}, {"grant", registration}, {"proof", proof}});
}
// Require the next accepted header to fit the previously accepted history.
void LocalNode::check_history(const Json &previous, const Json &next)
{
    if (previous.is_null())
        return;
    // Compare the next header with the highest accepted height.
    auto oldHeight = integer(previous.at("height")), height = integer(next.at("height"));
    require(height >= oldHeight, "CHAIN_ROLLBACK");
    // Refuse incompatible accepted histories rather than silently switching branches.
    require(header_at(quantity_of(oldHeight)).at("hash") == previous.at("hash"), "CHAIN_CONFLICT");
    require(integer(next.at("time")) >= integer(previous.at("time")), "CHAIN_TIME_ROLLBACK");
}
// Confirm the submitted transaction belongs to this deployment and completed successfully.
void LocalNode::verify_receipt(const std::string &hash)
{
    require(unhex(hash).size() == 32, "TX_HASH");
    // Ask whether the submitted transaction has a receipt yet.
    auto receipt = rpc("eth_getTransactionReceipt", Json::array({hash}));
    require(receipt.at("status") == "0x1" && receipt.at("to") == deployment_.at("registry"),
            "TRANSACTION_NOT_SUCCESSFUL");
}
}
