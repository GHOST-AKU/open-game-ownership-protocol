// SPDX-License-Identifier: Apache-2.0
// Evidence parsing and local-node access for the development profile.
// A proof provider brings evidence; it does not get to issue permission to play.

// Read this header once per compilation unit, even when several files include it.
#pragma once
// Bring in hashing or signature helpers; gameplay randomness is not used for keys.
#include "crypto.h"

// Group these names together so they do not collide with unrelated game code.
namespace ogop
{
// Keep these related fields together as one small data record.
struct Rlp
{
    Bytes raw, data;
    bool list = false;
    std::vector<Rlp> children;
};
// Decode one complete RLP value and reject any trailing hitchhiker bytes.
Rlp decode_rlp(const Bytes &bytes);
// Encode one byte string with Ethereum's canonical RLP rules.
Bytes encode_rlp_string(const Bytes &bytes);
// Wrap already encoded child items in a single RLP list.
Bytes encode_rlp_list(const std::vector<Bytes> &encoded_items);
// Connect code identity, account proof, storage proof, and returned snapshot bytes.
Json verify_bundle(const Json &deployment, const Json &bundle);
// Declare this object's responsibilities; member functions below are its entry points.
class LocalNode
{
    // Hold the deployment identity pinned into this build.
    Json deployment_;

  public:
    explicit LocalNode(Json deployment) : deployment_(std::move(deployment))
    {
    }
    // Send JSON-RPC only to the fixed local endpoint with bounded time and response size.
    Json rpc(const std::string &method, const Json &params);
    // Fetch the requested block header through the local RPC helper.
    Json header_at(const std::string &quantity);
    // Collect one block-consistent package of header, snapshots, code, and proofs.
    Json bundle(const std::string &token_id, const std::string &grant_id = "");
    // Require the next accepted header to fit the previously accepted history.
    void check_history(const Json &previous, const Json &next);
    // Confirm the submitted transaction belongs to this deployment and completed successfully.
    void verify_receipt(const std::string &tx_hash);
};
}
