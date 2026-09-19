// Semantic model B: predicate tables + explicit state reducers, no imports from model A.
// Inputs are validated adapter facts, NOT network messages or cryptographic proofs.
import fs from 'node:fs';

const clone = x => structuredClone(x);
const same = (a,b) => stable(a) === stable(b);
function stable(v) {
  if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map(k => JSON.stringify(k)+':'+stable(v[k])).join(',') + '}';
  return JSON.stringify(v);
}
const firstFailure = rules => rules.find(([valid]) => !valid)?.[1];
const no = result => ({result});
const ok = state => ({result:'ACCEPT', state});

function grantRules(s,g,registered) {
  const scope = g.scope.length > 0 && same(g.scope,[...new Set(g.scope)].sort()) && g.scope.every(k => s.policy.scope.includes(k));
  return scope && Boolean(g.device) && ['OWNER','DELEGATE'].includes(g.role) &&
    (g.role !== 'DELEGATE' || Boolean(g.player)) &&
    g.nb <= registered && registered < g.exp && g.exp-g.nb <= s.policy.G;
}

function entitlement(s,g) {
  const r = s.grants[g.id];
  const slot = s.slots[g.slot];
  return firstFailure([
    [s.ref===g.ref && s.rights===g.rights,'DOMAIN_MISMATCH'],
    [s.status==='ACTIVE','LICENSE_INACTIVE'],
    [s.owner===g.owner && s.oe===g.oe && s.ae===g.ae,'OWNER_OR_EPOCH_MISMATCH'],
    [r?.active && same(r.body,g) && slot?.grant===g.id && slot?.generation===g.gen,'GRANT_INACTIVE'],
    [r && grantRules(s,g,r.registered),'INVALID_GRANT'],
  ]);
}

function checkCapability(x) {
  const {state:s,grant:g,evidence:e,now} = x;
  let err = firstFailure([
    [e.verified && e.assurance==='INDEPENDENT','UNVERIFIED_EVIDENCE'],
    [!x.conflict,'CHAIN_CONFLICT'], [x.manifest,'MISSING_MANIFEST']
  ]) || entitlement(s,g);
  if (err) return no(err);
  if (x.latest) {
    err = !x.latest.verified ? 'UNVERIFIED_EVIDENCE' : entitlement(x.latest.state,g);
    if (err) return no(err);
  }
  const begin = Math.max(e.time,g.nb,s.grants[g.id].registered);
  const end = Math.min(g.exp,e.time+s.policy.W);
  const body = {ref:s.ref,rights:s.rights,grant:g.id,oe:g.oe,ae:g.ae,device:g.device,
    scope:g.scope,block:e.block,nb:begin,exp:end,refresh:Math.min(end,e.time+s.policy.F)};
  err = firstFailure([
    [x.op!=='derive' || (e.time<=now && now<e.time+s.policy.F),'STALE_EVIDENCE'],
    [now>=begin,'NOT_YET_VALID'], [now<end,'EXPIRED'],
    [x.body==null || same(x.body,body),'CAPABILITY_MISMATCH'],
    [x.device_ok,'DEVICE_PROOF_INVALID']
  ]);
  return err ? no(err) : {result:'ACCEPT',body};
}

function removeGrant(s,rec,time) {
  const slot = s.slots[rec.body.slot];
  Object.assign(slot,{grant:null,reuse:Math.max(slot.reuse,Math.min(rec.body.exp,time+s.policy.W))});
  rec.active=false;
}

function register(s,x) {
  const g=x.grant, t=x.time;
  let err=firstFailure([
    [s.ref===g.ref && s.rights===g.rights,'DOMAIN_MISMATCH'],
    [s.owner===g.owner && s.oe===g.oe && s.ae===g.ae,'OWNER_OR_EPOCH_MISMATCH']
  ]);
  if(err) return no(err);
  if(s.grants[g.id]) return same(s.grants[g.id].body,g) ? ok(s) : no('INVALID_GRANT');
  const slot=s.slots[g.slot];
  if(!slot) return no('SLOT_UNAVAILABLE');
  const prior=s.grants[slot.grant];
  const occupied=prior?.active && prior.body.exp>t;
  const delegates=Object.values(s.grants).filter(r => r.active && r.body.oe===s.oe &&
    r.body.ae===s.ae && r.body.exp>t && r.body.role==='DELEGATE').length;
  err=firstFailure([
    [g.gen===slot.generation+1,'GENERATION_MISMATCH'],
    [t>=slot.reuse && !occupied,'SLOT_UNAVAILABLE'],
    [grantRules(s,g,t),'INVALID_GRANT'],
    [g.role!=='DELEGATE' || delegates<s.policy.D,'DELEGATE_LIMIT'],
    [x.device_ok,'DEVICE_PROOF_INVALID']
  ]);
  if(err) return no(err);
  if(prior) prior.active=false;
  slot.generation=g.gen; slot.grant=g.id;
  s.grants[g.id]={body:g,registered:t,active:true};
  return ok(s);
}

const reducers = {
  revoke(s,x) {
    for(const slot of s.slots) {
      const record=s.grants[slot.grant];
      if(record?.active) removeGrant(s,record,x.time);
    }
    s.ae++;
  },
  transfer(s,x) {
    if(!x.recipient) return 'UNAUTHORIZED';
    s.owner=x.recipient; s.oe++; s.ae++;
    s.slots=s.slots.map(()=>({generation:0,grant:null,reuse:0}));
  },
  burn(s,x) {s.status='BURNED';s.oe++;s.ae++;},
  migrate(s,x) {
    if(!x.migration_supported) return 'UNSUPPORTED_MIGRATION';
    if(!x.target) return 'MALFORMED';
    s.status='MIGRATED';s.oe++;s.ae++;s.target=x.target;
  }
};

function change(x) {
  const s=clone(x.state);
  if(x.op==='exit') {
    if(!x.authorized) return no('UNAUTHORIZED');
    s.issuer_active=false;return ok(s);
  }
  let err=firstFailure([[s.status==='ACTIVE','TERMINAL_STATE'],[x.authorized,'UNAUTHORIZED']]);
  if(err) return no(err);
  if(x.op==='register') return register(s,x);
  if(x.op==='release') {
    const r=s.grants[x.grant_id];
    if(!r || r.body.oe!==s.oe || r.body.ae!==s.ae) return no('GRANT_INACTIVE');
    if(r.active) removeGrant(s,r,x.time);
    return ok(s);
  }
  err=firstFailure([[x.nonce===s.nonce,'NONCE_MISMATCH'],[x.time<x.deadline,'EXPIRED']]);
  if(err) return no(err);
  if(!reducers[x.op]) return no('MALFORMED');
  err=reducers[x.op](s,x);
  if(err) return no(err);
  s.nonce++;return ok(s);
}

function external(x) {
  const rules=x.op==='mint' ? [
    [x.issuer_active && x.signer_current && x.authorized,'UNAUTHORIZED'],
    [x.time<x.deadline,'EXPIRED'],[!x.nonce_used && !x.license_exists,'REPLAY']
  ] : [
    [x.proof_verified,'UNVERIFIED_EVIDENCE'],[x.source_status==='MIGRATED','SOURCE_NOT_TERMINAL'],
    [x.target_matches && x.rights_match,'DOMAIN_MISMATCH'],[!x.nullifier_used,'REPLAY']
  ];
  const err=firstFailure(rules);
  return err ? no(err) : {result:'ACCEPT',consumed:true};
}

export function evaluate(x) {
  if(['derive','run'].includes(x.op)) return checkCapability(x);
  if(['mint','import'].includes(x.op)) return external(x);
  return change(x);
}

const cases=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
process.stdout.write(JSON.stringify(cases.map(c=>({id:c.id,output:evaluate(c.input)}))));
