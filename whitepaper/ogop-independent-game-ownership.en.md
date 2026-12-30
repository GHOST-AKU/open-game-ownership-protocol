# OGOP: A Protocol for Independent Game Ownership

![OGOP](../brand/ogop-cover-logo.png)

GHOST_AKU · ghost.aku.ai@gmail.com

29 December 2026 · Draft for review

**Abstract**  When a game store closes, players who reinstall a game on a new computer still need to establish that they hold a license. A receipt identifies the original buyer, but the license may have changed hands. The Open Game Ownership Protocol (OGOP) separates verification of license ownership from permission to run the game on a device. The game checks the current holder and the devices they have authorized against a public registry. It then derives a time-limited credential locally. The player can play offline while the credential remains valid.

Once a transfer is final, the buyer can authorize a new device. How long the seller’s offline device continues to accept its old credential depends on when the offline period begins. We show that if the period starts at the timestamp of the authorization record, the remaining validity after transfer is at most one offline period. With a 24-second period, all 6,450 simulated cases satisfied this bound. Starting the clock on receipt of the record instead yielded a maximum of 29 seconds.

This bound is in registry time. The proof assumes common rules for verifying signatures and registry evidence, control of keys by the authorized parties, a unique finalized history with nondecreasing timestamps, and devices that enforce the rules throughout and prevent state rollback. A bound in elapsed real time must also account for the maximum errors of both the registry timestamp and the device clock.

## 1. Introduction

A single payment can buy a game for years of play. The service that verifies the purchase may have to run for decades. If each installation requires a fresh activation credential from the original store, the useful life of the purchase depends on both the sales agreement and the lifetime of the service. Even if the publisher intends to honor its commitments, a successor to the store needs a reliable way to determine which licenses remain valid and who holds them.

### 1.1 Three consequences of a shutdown

On 14 December 2023, Ubisoft announced the removal of The Crew from online stores. Existing customers could continue playing until 31 March 2024. According to the announcement, shutting down the servers would end access on all platforms. Ubisoft cited constraints involving server infrastructure and licensing [1]. Sales ended on one date and access for existing customers on another.

Gran Turismo Sport ended online services on 31 January 2024. The official notice listed Open Lobby and Sport Mode among the features that would close. Offline features and previously purchased downloadable content would remain available [2]. What survives a server shutdown depends in part on which functions the local program can perform on its own.

Minecraft: Story Mode illustrates a third case. An official notice asked customers who had purchased either season to download the remaining episodes before service ended on 25 June 2019 [3]. Even a player with proof of purchase for an entire season still needed to obtain the program and data for each episode.

These notices concern services required for play, features that run offline, and software delivery. The outcomes alone tell us little about how much of the loss arose from license verification. A different receipt cannot restore a simulation that ran on a remote server. To isolate the role of licensing, we hold the software and execution environment fixed and examine what happens when the verification service alone disappears.

### 1.2 Scope of the problem

Suppose the complete installer, required components, and original license terms have been preserved, and the device meets the game’s requirements. After the store permanently goes offline, a verifier with no access to the player’s account data should be able to determine, from materials supplied by the player and public records, whether that player may authorize a new device. If the license has changed hands, the same verifier should reject a request based on the former holder’s old entitlement. This second requirement distinguishes verification from file preservation. The former holder can retain a receipt and an installer that are byte for byte identical before and after transfer.

OGOP takes this as its criterion for independent verification. In this paper, ownership means the holder’s authority to exercise rights over a particular game license under the terms set at issuance, including authorizing devices and transferring the license. Copyright in the game remains with the rights holders. Independence here concerns the original store. Verification may rely on public records maintained jointly by other participants.

### 1.3 Authority to transfer a license

A rights holder may expressly permit transfers. Another possible basis is exhaustion of the distribution right, which limits control over subsequent circulation of a particular copy after its first sale. Digital delivery generally involves copying. Which works qualify for exhaustion and whether the recipient may make the copies needed to run the work are separate questions [4].

In UsedSoft, the Court of Justice of the European Union held that the distribution right in a copy of a computer program may be exhausted where the rights holder permits a download and grants unlimited use in time for a fee corresponding to the copy’s economic value. The Court also held that the original acquirer must make their copy unusable upon resale [5]. In a case involving Steam, the French Court of Cassation considered the creative elements of games, including graphics, music, and narrative, and upheld the finding that exhaustion did not apply to the downloaded games at issue [6].

We consider licenses for which the rights holder expressly permits transfer. Section 4 shows why an offline device may still accept an old credential for a time after transfer. Where the terms require the old copy to become unusable at settlement, proof of registration alone is insufficient to establish compliance.

## 2. Limits of existing mechanisms

### 2.1 Platform accounts and digital rights management

A platform can use one database for sales, refunds, account recovery, and device activation. On receiving an activation request, it can look up the current purchase status of the account. This gives the operations a consistent order. A verifier outside the platform, however, generally has to accept the platform’s answer.

Digital rights management (DRM) brings this decision into the game. A game using the Steamworks DRM wrapper, for example, can invoke Steam and check ownership before launch [7]. This explains how software enforces the platform’s decision. For another program to take over, the game also needs public rules specifying what evidence to check and how to determine its freshness.

For a product whose users may keep copies indefinitely and whose subsequent transfers need no tracking, the publisher can simply distribute a complete installer without activation. A registry serves an additional purpose when a valid transfer must end the seller’s authority to allocate device permissions.

### 2.2 Permanent and time-limited credentials

Consider a purchase credential signed by the publisher and verifiable locally in perpetuity. If Alice transfers her license to Bob, she can retain all the files she had before and after signing the transfer. A new computer checking only the publisher’s signature sees exactly the same credential in either case. Authenticity alone says little about who can dispose of the license today.

An expiration date limits the use of old credentials. Existing licensing systems allow a client to borrow a license from a server for a specified period [8]. If every renewal requires that same server, all credentials eventually expire once its operator leaves. Long-term use therefore requires a way to renew after the original server closes.

### 2.3 Transferable digital tokens

Non-fungible tokens (NFTs) supply another part of the solution. An ERC-721 contract can record the address that holds each token and provide interfaces for queries and transfers [9]. Two marketplaces reading the same finalized history can agree on which address holds a token.

A token identifier alone says nothing about the game version, the actions permitted to the holder, or how the game should treat previously authorized devices. Requiring a successful ownership query at every launch would also preclude offline play. We therefore separate frequent local execution from changes of rights that require common agreement.

## 3. License ownership and device authorization

### 3.1 Issuance and transfer

Each license has a unique identifier. The publisher binds it to a product, version, digest of the original terms, device policy, and conditions for offline use. A verifier can recompute the digest to check a copy of the terms against the text at issuance. Holders, stores, and archives can each retain copies. The publisher can close issuance when sales end while existing licenses remain available for authorization and transfer on their original terms.

Transfers also require a way to resolve conflicting requests. Suppose Alice signs two requests transferring the same license, one to Bob and one to Carol. Each recipient can verify the signature they receive. Neither signature tells its recipient whether the other request has been accepted. Double spending in electronic payments has the same property [10].

Resolving the conflict takes two steps. First, the parties use agreed rules to establish a transaction order that will stand. We call this finality. Second, the registry applies its rules in that order, using the state immediately preceding each transaction. If the transfer to Bob succeeds first, the transfer to Carol fails because Alice has lost the authority to transfer. Both recipients can independently recompute the result.

### 3.2 Choosing a public registry

A registry run by a single institution independent of the store already meets the store-exit condition in Section 1. The institution numbers changes, checks signatures, and publishes results. Authorization can continue as long as it accepts requests and publishes the same history to everyone. If it closes, readers with full copies can still check past transactions. They need a separate agreement on who may assign the next sequence number.

An append-only log lowers the cost of auditing history. In Certificate Transparency, a consistency proof can show that a reader’s new log extends the old one. An operator could present two readers with conflicting extensions, each accompanied by a valid proof [11]. Exchanging records helps detect the conflict. Deciding which transfer takes effect still requires a rule for choosing a common history.

Where participants already trust a set of institutions, those institutions can jointly sign registry decisions. Suppose at most one of four institutions misbehaves and a record at a given position requires three signatures. Any two groups of three share at least two members. At least one follows the rule against signing conflicting records. Hence two conflicting records cannot both obtain confirmation. This establishes uniqueness. If two members stop working, however, the others cannot confirm further records. Membership changes also require an agreed procedure.

If holders should be able to submit changes even after all the original stores and registrars have left, successor operators need a way to join and verify the history. The OGOP Core specification uses a public blockchain to register authorizations [12]. On a network with open participation, successor nodes can join under the network’s rules, verify the history, and continue accepting transactions. Game companies need not approve each successor individually. A contract that lets the store freeze transfers unilaterally, or evidence available only from that store, would preserve the original dependency.

A public blockchain entails confirmation delays, fees, and possible disclosure of links between licenses. A federation can also satisfy the consistency and timing assumptions below if participants trust its institutions and succession process. The advantage of a public chain is that the industry can share a procedure for replacing registry operators independently of any particular company.

### 3.3 Registering a device

The holder controls a key for signing authorizations and transfers. The device uses a different key. This separation lets players keep the key that controls the license outside the game process during everyday play. Access to a gaming device alone grants no authority to transfer its license.

Device registration proceeds as follows.

1. The device generates a key pair, submits the public key, and proves possession of the corresponding private key. The public key identifies the target of the authorization.
2. The holder checks the game, device, scope, and expiration date, then signs a grant specific to this license and the current ownership period.
3. The registry checks the current holder, available device slots, and signature. Once the registration is final, the device obtains evidence of its validity.
4. The game checks the license terms and record, then derives a time-limited local credential. All permissions and deadlines in the credential can be recomputed from the original evidence.

| Action | Required authority | Effect on other devices |
|---|---|---|
| Launch | Device key and valid credential | Other grants remain in force |
| Register a device | Holder’s signature and device proof | Uses one available slot |
| Transfer a license | Holder or expressly delegated transfer authority | Prior registrations cease to qualify for fresh credentials |

Table 1. Authority and effects of launch, registration, and transfer.

At each launch the game generates a random challenge for that session. The device signs the challenge together with the game identifier and credential. Replaying the response to one challenge fails on the next distinct challenge. The holder need not sign at every launch, and the publisher need not issue credentials online.

### 3.4 Conditions for independent verification

![Publishers and holders submit changes to a public registry. A local verifier checks the evidence and supplies a time-limited credential to the game.](assets/ogop-architecture.en.svg)

Figure 1. Verification paths for license changes and game launch. Launch uses a local credential and device signature. Renewal requires fresh evidence.

A verifier may obtain registry records from a third party. To make that party replaceable, the verifier checks the network, the program enforcing the registry rules, and the record’s inclusion in finalized history. If a provider simply returns “allow,” changing providers means choosing a new authority to approve launches. If it returns independently verifiable evidence, only the source of the evidence changes.

## 4. Offline play and transfer of ownership

### 4.1 What an offline device can know

Suppose a device stops receiving external messages. Consider two histories. In the first, the holder keeps the license. In the second, the holder transfers it immediately after the device disconnects. The histories are identical until disconnection.

Until another message arrives, the device can observe the same authorization, files, and clock in both histories. Any verifier using only these inputs will make the same decision at the same time. Allowing offline play in the first history thus entails the possibility of allowing it in the second. Faster network confirmation cannot resolve this ambiguity while the device has no way to receive the result.

We therefore let the new holder register devices as soon as the transfer is final and give old credentials a deadline that can be computed in advance. The buyer need not wait for all the seller’s devices to reconnect.

### 4.2 Computing the deadline

Let *t* be the timestamp of the finalized record from which the device derives the credential, *W* the maximum offline period allowed by the product, and *G* the expiration time of the grant signed by the holder. The credential expires at the earlier of two deadlines.

**E = min(G, t + W)**　　(1)

Provided all other checks pass, the device can use the credential only before *E*. Let *F* be the maximum age of evidence for deriving a fresh credential, with 0 < *F* < *W*. At derivation, the current time must be at or after *t* and strictly before *t* + *F*. The license and registration must still be valid. The device may then verify the saved evidence throughout the offline period. If it obtains a later record from the same history establishing that the authorization has ended, it must reject the old credential.

Equation (1) uses the record’s own timestamp. With receipt time as the starting point, a holder could repeatedly present the same record to fresh installations, each time obtaining a full offline period. Under (1), reinstalling, restarting, or replacing the verifier preserves the original deadline.

### 4.3 Overlap after transfer

Let *T* be the transfer timestamp in the same finalized history. If timestamps are nondecreasing, the former holder’s last valid record satisfies *t* ≤ *T*. Equation (1) then gives

**E ≤ min(G, T + W)**　　(2)

On the same time scale, the maximum remaining validity of the old credential after transfer is

**R = max(0, E − T) ≤ W**　　(3)

For example, suppose the offline period is 24 hours and the grant expires in a week. If the last valid record is dated Friday at 09:00 and the transfer is confirmed at noon, the old credential expires by Saturday at 09:00, leaving 21 hours. If the grant itself expires at 18:00 on Friday, only 6 hours remain.

These figures describe how long the old credential may still be accepted. Concurrent play also requires the buyer to have launched the game and the old device to have received no superseding record. Equation (3) does not count concurrent devices.

## 5. Revocation and repeated authorizations

### 5.1 Ownership periods and grant generations

Checking only the current holder leads to a subtle error. Suppose Alice transfers a license to Bob, who later transfers it back. The final holder is the original one. If a device need only show that the current holder signed its grant, all grants from Alice’s first period of ownership could become valid again. Some might still reside on devices she has sold.

To distinguish the two periods, each license carries a counter that advances on every transfer. A grant must specify the counter at signing. Writing the ownership state as the pair (address, ownership counter), with `A` and `B` denoting addresses, gives

**(A, 1) → (B, 2) → (A, 3)**　　(4)

In the third state, the signature on a grant from the first state still verifies, but the counter mismatch disqualifies it from registration. Every transfer path must advance the counter. A single path preserving the old value can defeat the distinction.

A holder may also want to revoke a group of devices while keeping the game. Within an ownership period, a separate counter identifies the grant generation. Revoking all grants advances this counter and invalidates signatures from prior generations. Revoking one device ends only its registration and leaves other grants in place. Transfer, mass revocation, and individual revocation thus affect ownership, all existing devices, and a single registration respectively.

### 5.2 Repeated delivery of a request

After a network timeout, a sender often cannot tell whether a request took effect. Requiring a newly signed grant with different content for each retry could consume several slots for one device. The registry therefore identifies a request by the complete contents of the grant. Repeating a registered grant preserves the original registration and deadline.

Each device slot has its own sequence number that advances on each new registration. The signature specifies the slot and sequence number. Releasing a slot preserves the number already used, so resubmitting a revoked request cannot restore the registration. Deliberately registering the same device key through two distinct requests is a separate case. Each request consumes a slot.

### 5.3 Reusing a slot

Suppose a license permits one registered device. If a released slot can be reassigned immediately, a holder can register many devices in quick succession and disconnect each after it obtains a credential. The registry shows only one active registration at any time, yet all prior credentials may still be valid.

Let *S* be the time of release. By the reasoning behind (2), credentials based on the old registration expire by min(*G*, *S* + *W*). Within one ownership period, deferring reassignment until then prevents overlap caused by rapid replacement. Once the grant itself expires, there is no reason for further delay.

Transfers follow a different rule. Requiring the buyer to wait until all the seller’s slots are reusable would let a single recent offline authorization delay activation. The buyer may register devices in a new ownership period. Several transfers in quick succession can consequently leave valid offline credentials from several periods.

## 6. Conditions and tests for independent verification

Once a transfer is final, the buyer may register a new device while the seller’s offline device still accepts its old credential. Both decisions can be correct. The first uses current ownership in the registry, the second the last authorization record available to the device. To bound the overlap, we first establish how the parties identify the same transfer and then translate the registry deadline into the time at which the device enforces it.

### 6.1 Agreement on license ownership

Two verifiers start from the same initial record, check signatures, and apply the registry rules in the same order. If they agree on the holder before a transaction, they reach the same decision on that transaction and agree on the holder afterward. Given common finality rules and a unique finalized history from the underlying network, each can independently compute ownership at the same point in time.

This distinguishes two network failures. When updates stop, the parties still agree on the last confirmed state. Devices can use existing credentials until their original deadlines. New registrations and renewals await fresh evidence. If the network presents conflicting finalized histories, the disagreement may concern who can register devices. The conflict must be resolved before evaluating subsequent grants. Distinguishing the two cases avoids reporting a temporary lack of evidence as revocation.

### 6.2 From registry time to elapsed time

Equation (3) bounds remaining validity in registry time. To know how long a buyer must wait to be sure an old credential has expired, we must account for two clock errors.

Let the registry timestamp differ from real time by at most *δ*, and the device clock by at most *ε*. Expiration is latest when the timestamp is ahead by *δ* and the device clock is behind by *ε*. The former moves the deadline forward by *δ*. The latter adds another *ε* before the device reads that time. Let *R′* be the duration for which the old device may still accept the credential, measured from the actual instant the transfer entered the history that ultimately became final. Then

**R′ ≤ W + δ + ε**　　(5)

Equation (5) starts at inclusion. Measuring from submission requires adding the wait for inclusion. The buyer’s authority to register devices begins at finality. Any wait for finality leaves the old credential’s deadline unchanged.

### 6.3 Enforcing the deadline on a device

To enforce expiration, the verifier must check the credential at each launch and retain the latest state it has accepted. A device that has learned of a revocation, for instance, should honor it on subsequent launches even if it goes offline. Equation (5) also requires the device to maintain the stated clock accuracy and prevent local state rollback.

Restoring a snapshot tests these assumptions. Restoring the program, clock, and storage to a point before revocation gives the verifier a credential and time that were valid then. It may allow another launch. Modifying the program can bypass local checks altogether. Both actions affect local execution. Other verifiers still require a valid signature and finalized registration evidence for a transfer. The former holder must regain authority to dispose of the license again.

### 6.4 What must survive the store

The change of computer in Section 1 involves three tasks. The player must be able to sign a new grant, the verifier must obtain registry evidence, and the new device must obtain and run the game. Each task requires different materials to survive.

The holder’s signing key controls device authorization and license transfer. Recovery procedures should therefore be agreed at issuance. Someone who obtains the key might sign a valid transfer request. A device key serves only to prove permission to run the game. Two machines with the same key can each answer launch challenges. Slots consequently count authorizations, and there may be more physical machines than slots.

Public registration enables a successor verifier to reconstruct ownership. It may also allow observers to link purchases and device changes associated with one address. In choosing what to publish, issuers must weigh the evidence needed for independent verification against the usage patterns those records may reveal.

Preserving the game itself depends on how it runs. Gran Turismo Sport retained its locally executed features after shutdown [2]. Preserving features that require remote computation also calls for working server software, a replacement service, or an offline version. Publishers can plan separately at issuance for continuity of license records and delivery of the game.

### 6.5 Credential conformance tests and a comparison of offline start times

We ask two questions. Given the same records, can a separately written verifier reproduce the decisions specified by the protocol? When delivery is delayed, how does the choice of start time affect remaining validity after transfer?

The project team implemented a verifier in SQLite following Sections 7–9 of the Core specification. It recomputes the credential contents and reasons for rejection from the original registration and known updates. A Python script supplies inputs and compares outputs. The decision logic runs independently of the existing Python and JavaScript implementations. The test inputs supply the outcomes of signature and blockchain evidence checks.

Of 32 credential derivation cases in the specification’s test vectors, the verifier accepted 7 and rejected 25. Of 13 launch cases, it accepted 7 and rejected 6. All 45 results matched expectations, including every field of successfully derived credentials. A device aware of a transfer rejected the old credential. An offline device could still accept the original record. Restoring a snapshot taken before expiration allowed another launch, reproducing the rollback described in Section 6.3.

The second experiment considers an authentic record delivered late. We set *W* to 24 seconds and *F* to 6 seconds. Relative to the record timestamp *t*, grant expiration ranged from 6 to 48 seconds, transfer from 0 to 24 seconds, and delivery from 0 to 5 seconds. Whole-second steps gave 43 × 25 × 6 combinations. The old device was unaware of the transfer. The comparison changed only the starting point in (1), replacing *t* with the delivery time.

| Start of offline period | Cases | Maximum remaining validity | Cases over 24 seconds |
|---|---:|---:|---:|
| Record timestamp | 6,450 | 24 seconds | 0 |
| Delivery time | 6,450 | 29 seconds | 340 |

Table 2. Remaining validity under (3). All times are simulated. The original record and the subsequent transfer may occur in the same second.

Delivery delay accounts for the difference between the maxima. When the record and transfer occur in the same second, delivery is five seconds late, and the grant lasts long enough, starting on delivery adds five seconds of validity. Starting at the record timestamp gives the same deadline whenever the evidence arrives. The 340 cases are counterexamples within the enumerated range. Their frequency in practice depends on the distributions of network delays and transfer times.

## 7. Economic incentives and operating costs

### 7.1 Who bears the costs?

One-time sales and long-term verification operate on different time scales. If the publisher must approve every launch, it must pay for verification long after new sales approach zero. With device authorization, the device performs the computation for routine launches. The network handles issuance, transfer, registration, and revocation. Renewal requires sufficiently recent records and can avoid a new registration transaction while the grant remains valid.

Over a given period, let *N* count launches, *M* registry state changes, and *Q* evidence updates. Let *c* be the average network cost per change, *d* the average cost of obtaining and verifying an update, and *H* fixed maintenance costs for the period. Ignoring the local cost of launching, the average cost per launch is

**C = (Mc + Qd + H) / N**　　(6)

Repeated launches on one device during a credential’s lifetime can leave the numerator unchanged. Frequent device changes, short offline periods, and expensive queries may offset the savings. For rarely played older games, even modest fixed costs can be high per launch. A shared registry spreads some infrastructure costs across games. Each version still needs preservation.

### 7.2 The effect of resale on publishers

Resale lets buyers recover part of their expenditure when they stop playing. For a developer, a secondary market may attract players who would otherwise never buy the game or displace new license sales. Transaction volume alone cannot tell us which effect dominates.

Let *D* be the developer’s actual share of resale proceeds over a period, *A* incremental net earnings from subsequent spending attributable to resale, *L* displaced new license sales, *m* the net contribution per new license, and *K* additional implementation and operating expenses. Holding other factors constant and counting each cost once, the change in developer earnings is

**ΔΠ = D + A − Lm − K**　　(7)

Suppose ten resales each yield the developer 8 yuan, added expenses total 20 yuan, and each new license would contribute 60 yuan. Ignoring subsequent spending, (7) gives a break-even point of one displaced new sale per ten resales.

| Displaced new sales | Resale share | Lost contribution | Added costs | Net change |
|---|---:|---:|---:|---:|
| 0 | 80 | 0 | 20 | +60 |
| 1 | 80 | 60 | 20 | 0 |
| 2 | 80 | 120 | 20 | −60 |

Table 3. Change in developer earnings under different rates of substitution. Amounts are in yuan. All parameters are illustrative.

Settled transactions reveal the developer’s share. Estimating *L* requires asking which purchases would have occurred without resale. A study would need to compare products or markets with similar prices, promotions, release dates, and customer populations. Counting every resale as a lost new sale understates the benefit. Assuming that no secondhand buyer would have purchased a new license overstates it.

### 7.3 Settlement and long-term preservation

Reliable resale revenue requires payment and delivery to be conditional on one another. Where both can occur in a single transaction, payment by the buyer, receipt by the seller, distribution of the developer’s share, and transfer of the license can take effect together or all revert. Where payment runs independently of the registry, the transaction provider remains responsible for escrow, reconciliation, and refunds on failed delivery. Ordinary launches need no further payment confirmation.

Long-term preservation must also cover periods of zero turnover. A percentage fee on transactions then yields nothing toward positive fixed costs. Publishers can fund preparation of a final version during the sales period and authorize several parties to preserve and deliver complete copies. Stores can sell downloads, backup, migration, and support separately. Separating these services from control of the license lets players take the same license to a different provider, lowering switching costs.

## 8. Conclusion

Long-term access to digital games involves two decisions on different time scales. At transfer, participants need to agree on who may issue the next authorization. At launch, the device need only establish that it remains within the scope of a valid grant. Separating these decisions lets licenses circulate after the original store closes while devices operate independently for a limited period.

The trade-off is measurable. If buyers can authorize devices immediately and old devices retain uninterrupted offline use, the two periods of use may overlap. With nondecreasing timestamps, bounded clock errors, and enforcement of the verification rules, the remaining lifetime of old credentials can be bounded in advance. A longer offline period reduces disruption from outages while increasing the time it may take for revocation to take effect on all devices.

For players, independent ownership means retaining a license when changing providers. Developers can assign distribution, license verification, and preservation to different parties, provided they specify at issuance which functions others can take over. Platforms can compete to deliver and maintain games for the same population of existing license holders.

Section 6 tests how a device decides once it has the records. A full interoperability trial would take the original issuance system offline and have a separate team reconstruct the registry state, change devices, and transfer a license using only archived materials, holder signatures, and the public network. Continued access after the store closes depends on whether players can obtain and verify these materials elsewhere.

## Correspondence with the specifications

| Paper | Specification | Subject |
|---|---|---|
| Sections 1 and 3 | Core v0.2 §§ 2–5, 10 [12] | Rights manifest, trust assumptions, device registration, and issuer exit |
| Sections 4 and 5 | Core v0.2 §§ 5–8 [12] | Ownership counter, revocation, slot cooldown, and offline validity |
| Section 6 | Core v0.2 §§ 3, 7–9, 11–12 [12] | Evidence, decision precedence, forks, and scope of verification |
| Section 7 | Commerce v0.1 §§ 2, 4–5 [13] and Marketplace v0.1 §§ 2–5 [14] | Transfer eligibility, revenue sharing, and settlement. Equations (6) and (7) are analytical models proposed in this paper. |

## References

Online sources accessed 29 December 2026. Materials for Section 6.5 are in `validation/core-v0.2/offline/` in the repository.

[1] Ubisoft. An Update on The Crew. 2023-12-14. <https://www.ubisoft.com/en-gb/game/the-crew/the-crew-2/news-updates/3u0la29yUBGBzYlwKp5QMZ>

[2] Polyphony Digital. ‘Gran Turismo Sport’ End of Online Services. 2023-09-29; updated  2024-01-29. <https://www.gran-turismo.com/gb/news/00_3090440.html>

[3] Minecraft. Important Minecraft: Story Mode Information. 2019. <https://www.minecraft.net/en-us/article/important-minecraft--story-mode-information>

[4] K. Kariyawasam, R. R. Subburaj. Importance of the doctrine of digital exhaustion in copyright law. International Journal of Law and Information Technology, 33 (2025), eaaf009. <https://doi.org/10.1093/ijlit/eaaf009>

[5] Court of Justice of the European Union (Grand Chamber). UsedSoft GmbH v Oracle International Corp. C-128/11, ECLI:EU:C:2012:407, 2012-07-03, paras. 72, 78–79. <https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=celex:62011CJ0128>

[6] Cour de cassation (France), First Civil Chamber. UFC-Que Choisir c. Valve Corporation. Pourvoi n° 23-13.738, ECLI:FR:CCASS:2024:C100555, 2024-10-23, paras. 13–15. <https://www.courdecassation.fr/decision/6719e3fa5857dd64cbdaa244>

[7] Valve. Steam DRM. Steamworks Documentation. <https://partner.steamgames.com/doc/features/drm>

[8] Revenera. License Borrowing. FlexNet Embedded License Server Administration Guide, 2024.07. <https://docs.revenera.com/fne/2024_07/adminguide/Content/helplibrary/License_Borrowing.htm>

[9] W. Entriken, D. Shirley, J. Evans, N. Sachs. ERC-721: Non-Fungible Token Standard. Ethereum Improvement Proposals, 2018. <https://eips.ethereum.org/EIPS/eip-721>

[10] S. Nakamoto. Bitcoin: A Peer-to-Peer Electronic Cash System. 2008, §§ 1–3. <https://bitcoin.org/bitcoin.pdf>

[11] B. Laurie, E. Messeri, R. Stradling. Certificate Transparency Version 2.0. IETF, RFC 9162, 2021-12, §§ 1, 2.1.4. <https://www.rfc-editor.org/rfc/rfc9162.html>

[12] Open Gaming Oasis. OGOP Core Specification v0.2. <https://github.com/GHOST-AKU/open-game-ownership-protocol/blob/573f98132a6731bc3f9a3faf9a9ac08ad4800dce/specification/core.md>

[13] Open Gaming Oasis. OGOP Commerce Adapter Specification v0.1. <https://github.com/GHOST-AKU/open-game-ownership-protocol/blob/573f98132a6731bc3f9a3faf9a9ac08ad4800dce/specification/commerce.md>

[14] Open Gaming Oasis. OGOP Marketplace Profile v0.1. <https://github.com/GHOST-AKU/open-game-ownership-protocol/blob/573f98132a6731bc3f9a3faf9a9ac08ad4800dce/specification/marketplace.md>
